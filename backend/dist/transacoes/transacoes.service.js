"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransacoesService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let TransacoesService = class TransacoesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async criarCompra(comercianteId, dto) {
        await this.garantirClienteDoComerciante(comercianteId, dto.clienteId);
        if (dto.itens.length === 0) {
            throw new common_1.BadRequestException("A comanda precisa ter ao menos um item.");
        }
        const valorTotal = dto.itens.reduce((soma, item) => soma + item.quantidade * item.precoUnitario, 0);
        return this.prisma.$transaction(async (tx) => {
            for (const item of dto.itens) {
                if (!item.produtoId)
                    continue;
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
                        throw new common_1.NotFoundException(`Produto "${item.descricao}" não encontrado no catálogo.`);
                    }
                    throw new common_1.BadRequestException(`Estoque insuficiente para "${produto.nome}": disponível ${produto.estoque}, foi pedido ${quantidadeInt}. ` +
                        `Ajuste o estoque em Produtos ou reduza a quantidade.`);
                }
            }
            return tx.transacao.create({
                data: {
                    comercianteId,
                    clienteId: dto.clienteId,
                    tipo: client_1.TipoTransacao.COMPRA,
                    valorTotal: new client_1.Prisma.Decimal(valorTotal.toFixed(2)),
                    observacao: dto.observacao,
                    itens: {
                        create: dto.itens.map((item) => ({
                            produtoId: item.produtoId ?? null,
                            descricao: item.descricao,
                            quantidade: new client_1.Prisma.Decimal(item.quantidade),
                            precoUnitario: new client_1.Prisma.Decimal(item.precoUnitario.toFixed(2)),
                            subtotal: new client_1.Prisma.Decimal((item.quantidade * item.precoUnitario).toFixed(2)),
                        })),
                    },
                },
                include: { itens: true },
            });
        });
    }
    async criarPagamento(comercianteId, dto) {
        await this.garantirClienteDoComerciante(comercianteId, dto.clienteId);
        const transacao = await this.prisma.transacao.create({
            data: {
                comercianteId,
                clienteId: dto.clienteId,
                tipo: client_1.TipoTransacao.PAGAMENTO,
                valorTotal: new client_1.Prisma.Decimal(dto.valor.toFixed(2)),
                formaPagamento: dto.formaPagamento,
                observacao: dto.observacao,
            },
        });
        const saldoAtual = await this.calcularSaldo(comercianteId, dto.clienteId);
        return { transacao, saldoAtual };
    }
    async calcularSaldo(comercianteId, clienteId) {
        const [compras, pagamentos] = await Promise.all([
            this.prisma.transacao.aggregate({
                where: { comercianteId, clienteId, tipo: client_1.TipoTransacao.COMPRA },
                _sum: { valorTotal: true },
            }),
            this.prisma.transacao.aggregate({
                where: { comercianteId, clienteId, tipo: client_1.TipoTransacao.PAGAMENTO },
                _sum: { valorTotal: true },
            }),
        ]);
        const totalCompras = Number(compras._sum.valorTotal ?? 0);
        const totalPagamentos = Number(pagamentos._sum.valorTotal ?? 0);
        return Number((totalCompras - totalPagamentos).toFixed(2));
    }
    async listarExtrato(comercianteId, clienteId) {
        await this.garantirClienteDoComerciante(comercianteId, clienteId);
        return this.prisma.transacao.findMany({
            where: { comercianteId, clienteId },
            include: { itens: true },
            orderBy: { createdAt: "desc" },
        });
    }
    async buscarPorId(comercianteId, transacaoId) {
        const transacao = await this.prisma.transacao.findFirst({
            where: { id: transacaoId, comercianteId },
            include: { itens: true, cliente: { select: { nome: true } } },
        });
        if (!transacao)
            throw new common_1.NotFoundException("Transação não encontrada.");
        return transacao;
    }
    async garantirClienteDoComerciante(comercianteId, clienteId) {
        const cliente = await this.prisma.cliente.findFirst({
            where: { id: clienteId, comercianteId },
            select: { id: true },
        });
        if (!cliente)
            throw new common_1.NotFoundException("Cliente não encontrado.");
    }
};
exports.TransacoesService = TransacoesService;
exports.TransacoesService = TransacoesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TransacoesService);
//# sourceMappingURL=transacoes.service.js.map