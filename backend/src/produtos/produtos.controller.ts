import { Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ProdutosService } from "./produtos.service";
import { CriarProdutoDto, AtualizarProdutoDto } from "./dto/produto.dto";
import { ComercianteAtual } from "../common/decorators/comerciante-atual.decorator";

@Controller("produtos")
@UseGuards(AuthGuard("jwt"))
export class ProdutosController {
  constructor(private readonly produtosService: ProdutosService) {}

  /**
   * GET /produtos/codigo/:codigo
   * Retorna 404 (não 200 com null) quando o produto não existe, para o
   * frontend usar isso como sinal de "abrir modal de cadastro rápido".
   */
  @Get("codigo/:codigo")
  async buscarPorCodigo(@ComercianteAtual() comercianteId: string, @Param("codigo") codigo: string) {
    const produto = await this.produtosService.buscarPorCodigoBarras(comercianteId, codigo);
    if (!produto) throw new NotFoundException("Produto não encontrado.");
    return produto;
  }

  @Get()
  listar(@ComercianteAtual() comercianteId: string, @Query("busca") busca?: string) {
    return this.produtosService.listar(comercianteId, busca);
  }

  @Get(":id")
  buscarPorId(@ComercianteAtual() comercianteId: string, @Param("id") id: string) {
    return this.produtosService.buscarPorId(comercianteId, id);
  }

  @Post()
  criar(@ComercianteAtual() comercianteId: string, @Body() dto: CriarProdutoDto) {
    return this.produtosService.criar(comercianteId, dto);
  }

  @Patch(":id")
  atualizar(@ComercianteAtual() comercianteId: string, @Param("id") id: string, @Body() dto: AtualizarProdutoDto) {
    return this.produtosService.atualizar(comercianteId, id, dto);
  }

  @Delete(":id")
  remover(@ComercianteAtual() comercianteId: string, @Param("id") id: string) {
    return this.produtosService.remover(comercianteId, id);
  }
}
