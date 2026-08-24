import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma, TipoTransacao } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CriarCompraDto, CriarPagamentoDto } from "./dto/transacao.dto";

@Injectable()
export class TransacoesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lança uma nova compra fiado para o cliente.
   * Primeiro valida e reserva o estoque de cada item vinculado a um produto do
   * catálogo (de forma atômica — sem risco de duas vendas simultâneas do mesmo
   * produto "roubarem" a mesma unidade de estoque). Se faltar estoque de
   * QUALQUER item, a venda inteira é cancelada, nada fica gravado pela metade.
   * Itens avulsos (sem produtoId, ex: granel digitado na hora) não têm controle de estoque.
   */
  async criarCompra(comercianteId: string, dto: CriarCompraDto) {
    await this.garantirClienteDoComerciante(comercianteId, dto.clienteId);

    if (dto.itens.length === 0) {
      throw new BadRequestException("A comanda precisa ter ao menos um item.");
    }

    const valorTotal = dto.itens.reduce(
      (soma, item) => soma + item.quantidade * item.precoUnitario,
      0,
    );

    return this.prisma.$transaction(async (tx) => {
      // Reserva de estoque: UPDATE condicional (só desconta SE tiver estoque suficiente).
      // updateMany com WHERE estoque >= quantidade é atômico no próprio Postgres —
      // se count vier 0, o WHERE não bateu (ou não achou o produto, ou faltava estoque).
      for (const item of dto.itens) {
        if (!item.produtoId) continue; // item avulso/granel não tem controle de estoque

        const quantidadeInt = Math.round(item.quantidade);
        const resultado = await tx.produto.updateMany({
          where: {
            id: item.produtoId,
            comercianteId,
            estoque: { gte: quantidadeInt },
          },
          data: { estoque: { decrement: quantidadeInt } },
        });

        if (resultado.count === 0) {
          const produto = await tx.produto.findFirst({
            where: { id: item.produtoId, comercianteId },
          });
          if (!produto) {
            throw new NotFoundException(
              `Produto "${item.descricao}" não encontrado no catálogo.`,
            );
          }
          throw new BadRequestException(
            `Estoque insuficiente para "${produto.nome}": disponível ${produto.estoque}, foi pedido ${quantidadeInt}. ` +
              `Ajuste o estoque em Produtos ou reduza a quantidade.`,
          );
        }
      }

      return tx.transacao.create({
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
              subtotal: new Prisma.Decimal(
                (item.quantidade * item.precoUnitario).toFixed(2),
              ),
            })),
          },
        },
        include: { itens: true },
      });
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
  async calcularSaldo(
    comercianteId: string,
    clienteId: string,
  ): Promise<number> {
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

  /** Detalhe de uma transação específica — usado pela tela de "detalhe da compra". */
  async buscarPorId(comercianteId: string, transacaoId: string) {
    const transacao = await this.prisma.transacao.findFirst({
      where: { id: transacaoId, comercianteId }, // isolamento multi-tenant: só acha se for deste comerciante
      include: { itens: true, cliente: { select: { nome: true } } },
    });
    if (!transacao) throw new NotFoundException("Transação não encontrada.");
    return transacao;
  }

  /** Garante isolamento multi-tenant: um comerciante não pode mexer em cliente de outro. */
  private async garantirClienteDoComerciante(
    comercianteId: string,
    clienteId: string,
  ) {
    const cliente = await this.prisma.cliente.findFirst({
      where: { id: clienteId, comercianteId },
      select: { id: true },
    });
    if (!cliente) throw new NotFoundException("Cliente não encontrado.");
  }
}
