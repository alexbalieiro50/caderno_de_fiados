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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientesController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const clientes_service_1 = require("./clientes.service");
const transacoes_service_1 = require("../transacoes/transacoes.service");
const cliente_dto_1 = require("./dto/cliente.dto");
const comerciante_atual_decorator_1 = require("../common/decorators/comerciante-atual.decorator");
let ClientesController = class ClientesController {
    constructor(clientesService, transacoesService) {
        this.clientesService = clientesService;
        this.transacoesService = transacoesService;
    }
    listar(comercianteId, busca) {
        return this.clientesService.listarComSaldo(comercianteId, busca);
    }
    buscarPorId(comercianteId, id) {
        return this.clientesService.buscarPorId(comercianteId, id);
    }
    async saldo(comercianteId, id) {
        const saldo = await this.transacoesService.calcularSaldo(comercianteId, id);
        return { saldo };
    }
    criar(comercianteId, dto) {
        return this.clientesService.criar(comercianteId, dto);
    }
    atualizar(comercianteId, id, dto) {
        return this.clientesService.atualizar(comercianteId, id, dto);
    }
    remover(comercianteId, id) {
        return this.clientesService.remover(comercianteId, id);
    }
};
exports.ClientesController = ClientesController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Query)("busca")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ClientesController.prototype, "listar", null);
__decorate([
    (0, common_1.Get)(":id"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Param)("id", common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ClientesController.prototype, "buscarPorId", null);
__decorate([
    (0, common_1.Get)(":id/saldo"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Param)("id", common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ClientesController.prototype, "saldo", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, cliente_dto_1.CriarClienteDto]),
    __metadata("design:returntype", void 0)
], ClientesController.prototype, "criar", null);
__decorate([
    (0, common_1.Patch)(":id"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Param)("id", common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, cliente_dto_1.AtualizarClienteDto]),
    __metadata("design:returntype", void 0)
], ClientesController.prototype, "atualizar", null);
__decorate([
    (0, common_1.Delete)(":id"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Param)("id", common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ClientesController.prototype, "remover", null);
exports.ClientesController = ClientesController = __decorate([
    (0, common_1.Controller)("clientes"),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)("jwt")),
    __metadata("design:paramtypes", [clientes_service_1.ClientesService,
        transacoes_service_1.TransacoesService])
], ClientesController);
//# sourceMappingURL=clientes.controller.js.map