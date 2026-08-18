import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, TipoTransacao } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CriarCompraDto, CriarPagamentoDto } from "./dto/transacao.dto";

@Injectable()
export class TransacoesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lança uma nova compra fiado para o cliente.
   * Cria a Transacao (tipo COMPRA) + seus ItensTransacao numa única
   * transação de banco (tudo ou nada).
   */
  async criarCompra(comercianteId: string, dto: CriarCompraDto) {
    await this.garantirClienteDoComerciante(comercianteId, dto.clienteId);

    if (dto.itens.length === 0) {
      throw new BadRequestException("A comanda precisa ter ao menos um item.");
    }

    const valorTotal = dto.itens.reduce(
      (soma, item) => soma + item.quantidade * item.precoUnitario,
      0
    );

    return this.prisma.transacao.create({
      data: {
        comercianteId,
        clienteId: dto.clienteId,
        tipo: TipoTransacao.COMPRA,
        valorTotal: new Prisma.Decimal(valorTotal.toFixed(2)),
        observacao: dto.observacao,
        itens: {
          create: dto.itens.map((item) => ({
            produtoId: item.produtoId ?? null,
            descricao: item.descricao,
            quantidade: new Prisma.Decimal(item.quantidade),
            precoUnitario: new Prisma.Decimal(item.precoUnitario.toFixed(2)),
            subtotal: new Prisma.Decimal((item.quantidade * item.precoUnitario).toFixed(2)),
          })),
        },
      },
      include: { itens: true },
    });
  }

  /**
   * Registra um pagamento (baixa) no saldo do cliente.
   * Não impede pagamento maior que o saldo devedor (o comerciante pode
   * querer registrar adiantamento) — mas avisa no retorno via saldoResultante negativo.
   */
  async criarPagamento(comercianteId: string, dto: CriarPagamentoDto) {
    await this.garantirClienteDoComerciante(comercianteId, dto.clienteId);

    const transacao = await this.prisma.transacao.create({
      data: {
        comercianteId,
        clienteId: dto.clienteId,
        tipo: TipoTransacao.PAGAMENTO,
        valorTotal: new Prisma.Decimal(dto.valor.toFixed(2)),
        formaPagamento: dto.formaPagamento,
        observacao: dto.observacao,
      },
    });

    const saldoAtual = await this.calcularSaldo(comercianteId, dto.clienteId);
    return { transacao, saldoAtual };
  }

  /**
   * Saldo devedor = soma(COMPRA) - soma(PAGAMENTO).
   * Calculado sempre no banco via aggregate — nunca lido de uma coluna
   * "cacheada", evitando dessincronização entre extrato e saldo exibido.
   */
  async calcularSaldo(comercianteId: string, clienteId: string): Promise<number> {
    const [compras, pagamentos] = await Promise.all([
      this.prisma.transacao.aggregate({
        where: { comercianteId, clienteId, tipo: TipoTransacao.COMPRA },
        _sum: { valorTotal: true },
      }),
      this.prisma.transacao.aggregate({
        where: { comercianteId, clienteId, tipo: TipoTransacao.PAGAMENTO },
        _sum: { valorTotal: true },
      }),
    ]);

    const totalCompras = Number(compras._sum.valorTotal ?? 0);
    const totalPagamentos = Number(pagamentos._sum.valorTotal ?? 0);

    return Number((totalCompras - totalPagamentos).toFixed(2));
  }

  /** Extrato completo (compras + pagamentos) ordenado do mais recente para o mais antigo. */
  async listarExtrato(comercianteId: string, clienteId: string) {
    await this.garantirClienteDoComerciante(comercianteId, clienteId);

    return this.prisma.transacao.findMany({
      where: { comercianteId, clienteId },
      include: { itens: true },
      orderBy: { createdAt: "desc" },
    });
  }

  /** Garante isolamento multi-tenant: um comerciante não pode mexer em cliente de outro. */
  private async garantirClienteDoComerciante(comercianteId: string, clienteId: string) {
    const cliente = await this.prisma.cliente.findFirst({
      where: { id: clienteId, comercianteId },
      select: { id: true },
    });
    if (!cliente) throw new NotFoundException("Cliente não encontrado.");
  }
}
