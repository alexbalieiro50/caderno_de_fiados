import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CriarClienteDto, AtualizarClienteDto } from "./dto/cliente.dto";
import { TipoTransacao } from "@prisma/client";

export interface ClienteComSaldo {
  id: string;
  nome: string;
  apelido: string | null;
  telefone: string | null;
  saldoDevedor: number;
}

@Injectable()
export class ClientesService {
  constructor(private readonly prisma: PrismaService) {}

  async criar(comercianteId: string, dto: CriarClienteDto) {
    return this.prisma.cliente.create({ data: { ...dto, comercianteId } });
  }

  async atualizar(comercianteId: string, clienteId: string, dto: AtualizarClienteDto) {
    await this.buscarOuFalhar(comercianteId, clienteId);
    return this.prisma.cliente.update({ where: { id: clienteId }, data: dto });
  }

  async remover(comercianteId: string, clienteId: string) {
    await this.buscarOuFalhar(comercianteId, clienteId);
    // soft delete — preserva histórico de transações
    return this.prisma.cliente.update({ where: { id: clienteId }, data: { ativo: false } });
  }

  async buscarPorId(comercianteId: string, clienteId: string) {
    return this.buscarOuFalhar(comercianteId, clienteId);
  }

  /**
   * Lista clientes já com o saldo devedor calculado, opcionalmente
   * filtrando por busca fuzzy (nome ou apelido).
   *
   * Requer a extensão pg_trgm no Postgres:
   *   CREATE EXTENSION IF NOT EXISTS pg_trgm;
   * (adicionar numa migration — habilita o operador de similaridade `%`
   * e o índice GIN para busca ficar rápida com muitos clientes)
   */
  async listarComSaldo(comercianteId: string, termoBusca?: string): Promise<ClienteComSaldo[]> {
    const clientes = termoBusca
      ? await this.buscarPorNomeFuzzy(comercianteId, termoBusca)
      : await this.prisma.cliente.findMany({
          where: { comercianteId, ativo: true },
          orderBy: { nome: "asc" },
        });

    // Calcula o saldo de todos de uma vez (evita N+1 query)
    const saldosPorCliente = await this.prisma.transacao.groupBy({
      by: ["clienteId", "tipo"],
      where: { comercianteId, clienteId: { in: clientes.map((c) => c.id) } },
      _sum: { valorTotal: true },
    });

    const mapaSaldo = new Map<string, number>();
    for (const linha of saldosPorCliente) {
      const valor = Number(linha._sum.valorTotal ?? 0);
      const atual = mapaSaldo.get(linha.clienteId) ?? 0;
      const sinal = linha.tipo === TipoTransacao.COMPRA ? 1 : -1;
      mapaSaldo.set(linha.clienteId, atual + sinal * valor);
    }

    return clientes.map((c) => ({
      id: c.id,
      nome: c.nome,
      apelido: c.apelido,
      telefone: c.telefone,
      saldoDevedor: Number((mapaSaldo.get(c.id) ?? 0).toFixed(2)),
    }));
  }

  /** Busca fuzzy via pg_trgm — tolera erros de digitação e busca parcial. */
  private async buscarPorNomeFuzzy(comercianteId: string, termo: string) {
    return this.prisma.$queryRaw<
      { id: string; nome: string; apelido: string | null; telefone: string | null }[]
    >`
      SELECT id, nome, apelido, telefone
      FROM clientes
      WHERE comerciante_id = ${comercianteId}
        AND ativo = true
        AND (nome ILIKE ${"%" + termo + "%"} OR apelido ILIKE ${"%" + termo + "%"}
             OR similarity(nome, ${termo}) > 0.25)
      ORDER BY similarity(nome, ${termo}) DESC
      LIMIT 30
    `;
  }

  private async buscarOuFalhar(comercianteId: string, clienteId: string) {
    const cliente = await this.prisma.cliente.findFirst({ where: { id: clienteId, comercianteId } });
    if (!cliente) throw new NotFoundException("Cliente não encontrado.");
    return cliente;
  }
}
