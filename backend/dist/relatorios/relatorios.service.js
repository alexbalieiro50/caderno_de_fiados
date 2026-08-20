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
exports.RelatoriosService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let RelatoriosService = class RelatoriosService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async resumo(comercianteId, dataInicio, dataFim) {
        const [vendasAgg, pagamentosAgg, saldoTotalEmAberto, produtosMaisVendidos, maioresDevedores, totalClientesAtivos,] = await Promise.all([
            this.prisma.transacao.aggregate({
                where: {
                    comercianteId,
                    tipo: client_1.TipoTransacao.COMPRA,
                    createdAt: { gte: dataInicio, lte: dataFim },
                },
                _sum: { valorTotal: true },
                _count: true,
            }),
            this.prisma.transacao.aggregate({
                where: {
                    comercianteId,
                    tipo: client_1.TipoTransacao.PAGAMENTO,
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
            ticketMedio: Number((numeroVendas > 0 ? totalVendido / numeroVendas : 0).toFixed(2)),
            totalRecebido: Number(totalRecebido.toFixed(2)),
            saldoTotalEmAberto,
            totalClientesAtivos,
            produtosMaisVendidos,
            maioresDevedores,
        };
    }
    async calcularSaldoTotalEmAberto(comercianteId) {
        const [compras, pagamentos] = await Promise.all([
            this.prisma.transacao.aggregate({
                where: { comercianteId, tipo: client_1.TipoTransacao.COMPRA },
                _sum: { valorTotal: true },
            }),
            this.prisma.transacao.aggregate({
                where: { comercianteId, tipo: client_1.TipoTransacao.PAGAMENTO },
                _sum: { valorTotal: true },
            }),
        ]);
        const total = Number(compras._sum.valorTotal ?? 0) -
            Number(pagamentos._sum.valorTotal ?? 0);
        return Number(total.toFixed(2));
    }
    async produtosMaisVendidos(comercianteId, dataInicio, dataFim) {
        const resultado = await this.prisma.itemTransacao.groupBy({
            by: ["descricao"],
            where: {
                transacao: {
                    comercianteId,
                    tipo: client_1.TipoTransacao.COMPRA,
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
    async maioresDevedores(comercianteId, limite = 5) {
        const [comprasPorCliente, pagamentosPorCliente, clientes] = await Promise.all([
            this.prisma.transacao.groupBy({
                by: ["clienteId"],
                where: { comercianteId, tipo: client_1.TipoTransacao.COMPRA },
                _sum: { valorTotal: true },
            }),
            this.prisma.transacao.groupBy({
                by: ["clienteId"],
                where: { comercianteId, tipo: client_1.TipoTransacao.PAGAMENTO },
                _sum: { valorTotal: true },
            }),
            this.prisma.cliente.findMany({
                where: { comercianteId, ativo: true },
                select: { id: true, nome: true },
            }),
        ]);
        const mapaCompras = new Map(comprasPorCliente.map((c) => [
            c.clienteId,
            Number(c._sum.valorTotal ?? 0),
        ]));
        const mapaPagamentos = new Map(pagamentosPorCliente.map((p) => [
            p.clienteId,
            Number(p._sum.valorTotal ?? 0),
        ]));
        return clientes
            .map((c) => ({
            id: c.id,
            nome: c.nome,
            saldoDevedor: Number(((mapaCompras.get(c.id) ?? 0) - (mapaPagamentos.get(c.id) ?? 0)).toFixed(2)),
        }))
            .filter((c) => c.saldoDevedor > 0)
            .sort((a, b) => b.saldoDevedor - a.saldoDevedor)
            .slice(0, limite);
    }
};
exports.RelatoriosService = RelatoriosService;
exports.RelatoriosService = RelatoriosService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], RelatoriosService);
//# sourceMappingURL=relatorios.service.js.map