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
exports.RelatoriosController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const relatorios_service_1 = require("./relatorios.service");
const comerciante_atual_decorator_1 = require("../common/decorators/comerciante-atual.decorator");
function inicioDoDia(data = new Date()) {
    const d = new Date(data);
    d.setHours(0, 0, 0, 0);
    return d;
}
function fimDoDia(data = new Date()) {
    const d = new Date(data);
    d.setHours(23, 59, 59, 999);
    return d;
}
let RelatoriosController = class RelatoriosController {
    constructor(relatoriosService) {
        this.relatoriosService = relatoriosService;
    }
    resumo(comercianteId, dataInicioStr, dataFimStr) {
        const dataInicio = dataInicioStr ? new Date(dataInicioStr) : inicioDoDia();
        const dataFim = dataFimStr ? new Date(dataFimStr) : fimDoDia();
        return this.relatoriosService.resumo(comercianteId, dataInicio, dataFim);
    }
};
exports.RelatoriosController = RelatoriosController;
__decorate([
    (0, common_1.Get)("resumo"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Query)("dataInicio")),
    __param(2, (0, common_1.Query)("dataFim")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], RelatoriosController.prototype, "resumo", null);
exports.RelatoriosController = RelatoriosController = __decorate([
    (0, common_1.Controller)("relatorios"),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)("jwt")),
    __metadata("design:paramtypes", [relatorios_service_1.RelatoriosService])
], RelatoriosController);
//# sourceMappingURL=relatorios.controller.js.map