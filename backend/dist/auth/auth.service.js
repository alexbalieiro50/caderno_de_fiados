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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcrypt");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const HASH_FALSO = "$2b$12$CwTycUXWue0Thq9StjUM0uJ8i.ZK7yqLM/UnMr5c9RbUJBaXKF7hy";
let AuthService = class AuthService {
    constructor(prisma, jwtService) {
        this.prisma = prisma;
        this.jwtService = jwtService;
    }
    async registrar(dto) {
        const existente = await this.prisma.comerciante.findUnique({
            where: { email: dto.email },
        });
        if (existente)
            throw new common_1.ConflictException("E-mail já cadastrado.");
        const senhaHash = await bcrypt.hash(dto.senha, 12);
        try {
            const comerciante = await this.prisma.comerciante.create({
                data: {
                    nomeLoja: dto.nomeLoja,
                    email: dto.email,
                    senhaHash,
                    telefone: dto.telefone,
                },
            });
            return this.gerarToken(comerciante.id, comerciante.email);
        }
        catch (err) {
            if (err instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                err.code === "P2002") {
                throw new common_1.ConflictException("E-mail já cadastrado.");
            }
            throw err;
        }
    }
    async login(dto) {
        const comerciante = await this.prisma.comerciante.findUnique({
            where: { email: dto.email },
        });
        const senhaValida = await bcrypt.compare(dto.senha, comerciante?.senhaHash ?? HASH_FALSO);
        if (!comerciante || !senhaValida) {
            throw new common_1.UnauthorizedException("E-mail ou senha inválidos.");
        }
        return this.gerarToken(comerciante.id, comerciante.email);
    }
    async buscarPerfil(comercianteId) {
        const comerciante = await this.prisma.comerciante.findUnique({
            where: { id: comercianteId },
            select: {
                id: true,
                nomeLoja: true,
                email: true,
                telefone: true,
                chavePix: true,
            },
        });
        if (!comerciante)
            throw new common_1.NotFoundException("Comerciante não encontrado.");
        return comerciante;
    }
    async atualizarPerfil(comercianteId, dto) {
        return this.prisma.comerciante.update({
            where: { id: comercianteId },
            data: dto,
            select: {
                id: true,
                nomeLoja: true,
                email: true,
                telefone: true,
                chavePix: true,
            },
        });
    }
    gerarToken(comercianteId, email) {
        const token = this.jwtService.sign({ sub: comercianteId, email });
        return { token };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map