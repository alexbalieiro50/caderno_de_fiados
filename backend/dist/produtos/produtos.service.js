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
exports.ProdutosService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let ProdutosService = class ProdutosService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async buscarPorCodigoBarras(comercianteId, codigoBarras) {
        return this.prisma.produto.findFirst({
            where: { comercianteId, codigoBarras, ativo: true },
        });
    }
    async criar(comercianteId, dto) {
        if (dto.codigoBarras) {
            const existente = await this.buscarPorCodigoBarras(comercianteId, dto.codigoBarras);
            if (existente) {
                throw new common_1.ConflictException("Já existe um produto cadastrado com esse código de barras.");
            }
        }
        return this.prisma.produto.create({
            data: {
                comercianteId,
                nome: dto.nome,
                codigoBarras: dto.codigoBarras ?? null,
                preco: new client_1.Prisma.Decimal(dto.preco.toFixed(2)),
                estoque: dto.estoque ?? 0,
            },
        });
    }
    async listar(comercianteId, termoBusca) {
        return this.prisma.produto.findMany({
            where: {
                comercianteId,
                ativo: true,
                ...(termoBusca
                    ? { nome: { contains: termoBusca, mode: "insensitive" } }
                    : {}),
            },
            orderBy: { nome: "asc" },
        });
    }
    async buscarPorId(comercianteId, produtoId) {
        const produto = await this.prisma.produto.findFirst({
            where: { id: produtoId, comercianteId },
        });
        if (!produto)
            throw new common_1.NotFoundException("Produto não encontrado.");
        return produto;
    }
    async atualizar(comercianteId, produtoId, dto) {
        await this.buscarPorId(comercianteId, produtoId);
        if (dto.codigoBarras) {
            const conflito = await this.prisma.produto.findFirst({
                where: {
                    comercianteId,
                    codigoBarras: dto.codigoBarras,
                    id: { not: produtoId },
                },
            });
            if (conflito)
                throw new common_1.ConflictException("Já existe outro produto com esse código de barras.");
        }
        return this.prisma.produto.update({
            where: { id: produtoId },
            data: {
                ...(dto.nome !== undefined ? { nome: dto.nome } : {}),
                ...(dto.codigoBarras !== undefined
                    ? { codigoBarras: dto.codigoBarras }
                    : {}),
                ...(dto.preco !== undefined
                    ? { preco: new client_1.Prisma.Decimal(dto.preco.toFixed(2)) }
                    : {}),
                ...(dto.estoque !== undefined ? { estoque: dto.estoque } : {}),
            },
        });
    }
    async remover(comercianteId, produtoId) {
        await this.buscarPorId(comercianteId, produtoId);
        return this.prisma.produto.update({
            where: { id: produtoId },
            data: { ativo: false },
        });
    }
};
exports.ProdutosService = ProdutosService;
exports.ProdutosService = ProdutosService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProdutosService);
//# sourceMappingURL=produtos.service.js.map