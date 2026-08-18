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
exports.ClientesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let ClientesService = class ClientesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async criar(comercianteId, dto) {
        return this.prisma.cliente.create({ data: { ...dto, comercianteId } });
    }
    async atualizar(comercianteId, clienteId, dto) {
        await this.buscarOuFalhar(comercianteId, clienteId);
        return this.prisma.cliente.update({ where: { id: clienteId }, data: dto });
    }
    async remover(comercianteId, clienteId) {
        await this.buscarOuFalhar(comercianteId, clienteId);
        return this.prisma.cliente.update({ where: { id: clienteId }, data: { ativo: false } });
    }
    async buscarPorId(comercianteId, clienteId) {
        return this.buscarOuFalhar(comercianteId, clienteId);
    }
    async listarComSaldo(comercianteId, termoBusca) {
        const clientes = termoBusca
            ? await this.buscarPorNomeFuzzy(comercianteId, termoBusca)
            : await this.prisma.cliente.findMany({
                where: { comercianteId, ativo: true },
                orderBy: { nome: "asc" },
            });
        const saldosPorCliente = await this.prisma.transacao.groupBy({
            by: ["clienteId", "tipo"],
            where: { comercianteId, clienteId: { in: clientes.map((c) => c.id) } },
            _sum: { valorTotal: true },
        });
        const mapaSaldo = new Map();
        for (const linha of saldosPorCliente) {
            const valor = Number(linha._sum.valorTotal ?? 0);
            const atual = mapaSaldo.get(linha.clienteId) ?? 0;
            const sinal = linha.tipo === client_1.TipoTransacao.COMPRA ? 1 : -1;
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
    async buscarPorNomeFuzzy(comercianteId, termo) {
        return this.prisma.$queryRaw `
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
    async buscarOuFalhar(comercianteId, clienteId) {
        const cliente = await this.prisma.cliente.findFirst({ where: { id: clienteId, comercianteId } });
        if (!cliente)
            throw new common_1.NotFoundException("Cliente não encontrado.");
        return cliente;
    }
};
exports.ClientesService = ClientesService;
exports.ClientesService = ClientesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ClientesService);
//# sourceMappingURL=clientes.service.js.map