import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { TipoTransacao } from "@prisma/client";

export interface ProdutoMaisVendido {
  descricao: string;
  quantidadeVendida: number;
  totalVendido: number;
}

export interface ClienteDevedor {
  id: string;
  nome: string;
  saldoDevedor: number;
}

export interface ResumoFinanceiro {
  periodo: { dataInicio: string; dataFim: string };
  totalVendido: number;
  numeroVendas: number;
  ticketMedio: number;
  totalRecebido: number;
  /** Saldo devedor somado de TODOS os clientes, sempre "hoje" — não é filtrado pelo período,
   * porque é uma foto do estado atual da loja, não um evento que aconteceu dentro do período. */
  saldoTotalEmAberto: number;
  /** Total de clientes ativos cadastrados (não filtrado por período — é uma contagem total). */
  totalClientesAtivos: number;
  produtosMaisVendidos: ProdutoMaisVendido[];
  maioresDevedores: ClienteDevedor[];
}

@Injectable()
export class RelatoriosService {
  constructor(private readonly prisma: PrismaService) {}

  async resumo(
    comercianteId: string,
    dataInicio: Date,
    dataFim: Date,
  ): Promise<ResumoFinanceiro> {
    const [
      vendasAgg,
      pagamentosAgg,
      saldoTotalEmAberto,
      produtosMaisVendidos,
      maioresDevedores,
      totalClientesAtivos,
    ] = await Promise.all([
      this.prisma.transacao.aggregate({
        where: {
          comercianteId,
          tipo: TipoTransacao.COMPRA,
          createdAt: { gte: dataInicio, lte: dataFim },
        },
        _sum: { valorTotal: true },
        _count: true,
      }),
      this.prisma.transacao.aggregate({
        where: {
          comercianteId,
          tipo: TipoTransacao.PAGAMENTO,
          createdAt: { gte: dataInicio, lte: dataFim },
        },
        _sum: { valorTotal: true },
      }),
      this.calcularSaldoTotalEmAberto(comercianteId),
      this.produtosMaisVendidos(comercianteId, dataInicio, dataFim),
      this.maioresDevedores(comercianteId),
      this.prisma.cliente.count({ where: { comercianteId, ativo: true } }),
    ]);

    const totalVendido = Number(vendasAgg._sum.valorTotal ?? 0);
    const numeroVendas = vendasAgg._count;
    const totalRecebido = Number(pagamentosAgg._sum.valorTotal ?? 0);

    return {
      periodo: {
        dataInicio: dataInicio.toISOString(),
        dataFim: dataFim.toISOString(),
      },
      totalVendido: Number(totalVendido.toFixed(2)),
      numeroVendas,
      ticketMedio: Number(
        (numeroVendas > 0 ? totalVendido / numeroVendas : 0).toFixed(2),
      ),
      totalRecebido: Number(totalRecebido.toFixed(2)),
      saldoTotalEmAberto,
      totalClientesAtivos,
      produtosMaisVendidos,
      maioresDevedores,
    };
  }

  /** Soma o saldo devedor de todos os clientes ativos do comerciante — estado atual, não por período. */
  private async calcularSaldoTotalEmAberto(
    comercianteId: string,
  ): Promise<number> {
    const [compras, pagamentos] = await Promise.all([
      this.prisma.transacao.aggregate({
        where: { comercianteId, tipo: TipoTransacao.COMPRA },
        _sum: { valorTotal: true },
      }),
      this.prisma.transacao.aggregate({
        where: { comercianteId, tipo: TipoTransacao.PAGAMENTO },
        _sum: { valorTotal: true },
      }),
    ]);

    const total =
      Number(compras._sum.valorTotal ?? 0) -
      Number(pagamentos._sum.valorTotal ?? 0);
    return Number(total.toFixed(2));
  }

  /** Agrupa os itens vendidos (por descrição) no período, ordenado por valor total vendido. */
  private async produtosMaisVendidos(
    comercianteId: string,
    dataInicio: Date,
    dataFim: Date,
  ): Promise<ProdutoMaisVendido[]> {
    const resultado = await this.prisma.itemTransacao.groupBy({
      by: ["descricao"],
      where: {
        transacao: {
          comercianteId,
          tipo: TipoTransacao.COMPRA,
          createdAt: { gte: dataInicio, lte: dataFim },
        },
      },
      _sum: { subtotal: true, quantidade: true },
      orderBy: { _sum: { subtotal: "desc" } },
      take: 5,
    });

    return resultado.map((linha) => ({
      descricao: linha.descricao,
      quantidadeVendida: Number(linha._sum.quantidade ?? 0),
      totalVendido: Number(Number(linha._sum.subtotal ?? 0).toFixed(2)),
    }));
  }

  /** Os 5 clientes com maior saldo devedor no momento — útil pra saber quem cobrar primeiro. */
  private async maioresDevedores(
    comercianteId: string,
    limite = 5,
  ): Promise<ClienteDevedor[]> {
    const [comprasPorCliente, pagamentosPorCliente, clientes] =
      await Promise.all([
        this.prisma.transacao.groupBy({
          by: ["clienteId"],
          where: { comercianteId, tipo: TipoTransacao.COMPRA },
          _sum: { valorTotal: true },
        }),
        this.prisma.transacao.groupBy({
          by: ["clienteId"],
          where: { comercianteId, tipo: TipoTransacao.PAGAMENTO },
          _sum: { valorTotal: true },
        }),
        this.prisma.cliente.findMany({
          where: { comercianteId, ativo: true },
          select: { id: true, nome: true },
        }),
      ]);

    const mapaCompras = new Map(
      comprasPorCliente.map((c) => [
        c.clienteId,
        Number(c._sum.valorTotal ?? 0),
      ]),
    );
    const mapaPagamentos = new Map(
      pagamentosPorCliente.map((p) => [
        p.clienteId,
        Number(p._sum.valorTotal ?? 0),
      ]),
    );

    return clientes
      .map((c) => ({
        id: c.id,
        nome: c.nome,
        saldoDevedor: Number(
          (
            (mapaCompras.get(c.id) ?? 0) - (mapaPagamentos.get(c.id) ?? 0)
          ).toFixed(2),
        ),
      }))
      .filter((c) => c.saldoDevedor > 0)
      .sort((a, b) => b.saldoDevedor - a.saldoDevedor)
      .slice(0, limite);
  }
}
