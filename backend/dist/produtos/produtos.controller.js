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
exports.ProdutosController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const produtos_service_1 = require("./produtos.service");
const produto_dto_1 = require("./dto/produto.dto");
const comerciante_atual_decorator_1 = require("../common/decorators/comerciante-atual.decorator");
let ProdutosController = class ProdutosController {
    constructor(produtosService) {
        this.produtosService = produtosService;
    }
    async buscarPorCodigo(comercianteId, codigo) {
        const produto = await this.produtosService.buscarPorCodigoBarras(comercianteId, codigo);
        if (!produto)
            throw new common_1.NotFoundException("Produto não encontrado.");
        return produto;
    }
    listar(comercianteId, busca) {
        return this.produtosService.listar(comercianteId, busca);
    }
    buscarPorId(comercianteId, id) {
        return this.produtosService.buscarPorId(comercianteId, id);
    }
    criar(comercianteId, dto) {
        return this.produtosService.criar(comercianteId, dto);
    }
    atualizar(comercianteId, id, dto) {
        return this.produtosService.atualizar(comercianteId, id, dto);
    }
    remover(comercianteId, id) {
        return this.produtosService.remover(comercianteId, id);
    }
};
exports.ProdutosController = ProdutosController;
__decorate([
    (0, common_1.Get)("codigo/:codigo"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Param)("codigo")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ProdutosController.prototype, "buscarPorCodigo", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Query)("busca")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProdutosController.prototype, "listar", null);
__decorate([
    (0, common_1.Get)(":id"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProdutosController.prototype, "buscarPorId", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, produto_dto_1.CriarProdutoDto]),
    __metadata("design:returntype", void 0)
], ProdutosController.prototype, "criar", null);
__decorate([
    (0, common_1.Patch)(":id"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Param)("id")),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, produto_dto_1.AtualizarProdutoDto]),
    __metadata("design:returntype", void 0)
], ProdutosController.prototype, "atualizar", null);
__decorate([
    (0, common_1.Delete)(":id"),
    __param(0, (0, comerciante_atual_decorator_1.ComercianteAtual)()),
    __param(1, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProdutosController.prototype, "remover", null);
exports.ProdutosController = ProdutosController = __decorate([
    (0, common_1.Controller)("produtos"),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)("jwt")),
    __metadata("design:paramtypes", [produtos_service_1.ProdutosService])
], ProdutosController);
//# sourceMappingURL=produtos.controller.js.map