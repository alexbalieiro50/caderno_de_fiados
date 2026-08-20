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
exports.TransacoesController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const transacoes_service_1 = require("./transacoes.service");
const transacao_dto_1 = require("./dto/transacao.dto");
const comerciante_atual_decorator_1 = require("../common/decorators/comerciante-atual.decorator");
let TransacoesController = class TransacoesController {
    constructor(transacoesService) {
        this.transacoesService = transacoesService;
    }
    criarCompra(comercianteId, dto) {
        return this.transacoesService.criarCompra(comercianteId, dto);
    }
    criarPagamento(comercianteId, dto) {
        return this.transacoesService.criarPagamento(comercianteId, dto);
    }
    listarExtrato(comercianteId, clienteId) {
        return this.transacoesService.listarExtrato(comercianteId, clienteId);
    }
    buscarPorId(comercianteId, id) {
        return this.transacoesService.buscarPorId(comercianteId, id);
    }
};
exports.TransacoesController = TransacoesController;
__decorate([
    (0, common_1.Post)("compra"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, transacao_dto_1.CriarCompraDto]),
    __metadata("design:returntype", void 0)
], TransacoesController.prototype, "criarCompra", null);
__decorate([
    (0, common_1.Post)("pagamento"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, transacao_dto_1.CriarPagamentoDto]),
    __metadata("design:returntype", void 0)
], TransacoesController.prototype, "criarPagamento", null);
__decorate([
    (0, common_1.Get)("cliente/:clienteId"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Param)("clienteId", common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TransacoesController.prototype, "listarExtrato", null);
__decorate([
    (0, common_1.Get)(":id"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Param)("id", common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TransacoesController.prototype, "buscarPorId", null);
exports.TransacoesController = TransacoesController = __decorate([
    (0, common_1.Controller)("transacoes"),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)("jwt")),
    __metadata("design:paramtypes", [transacoes_service_1.TransacoesService])
], TransacoesController);
//# sourceMappingURL=transacoes.controller.js.map