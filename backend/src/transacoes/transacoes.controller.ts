import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { TransacoesService } from "./transacoes.service";
import { CriarCompraDto, CriarPagamentoDto } from "./dto/transacao.dto";
import { ComercianteAtual } from "../common/decorators/comerciante-atual.decorator";

@Controller("transacoes")
@UseGuards(AuthGuard("jwt"))
export class TransacoesController {
  constructor(private readonly transacoesService: TransacoesService) {}

  /** POST /transacoes/compra — lança um novo fiado (vindo da tela de scanner) */
  @Post("compra")
  criarCompra(
    @ComercianteAtual() comercianteId: string,
    @Body() dto: CriarCompraDto,
  ) {
    return this.transacoesService.criarCompra(comercianteId, dto);
  }

  /** POST /transacoes/pagamento — baixa parcial ou total do saldo devedor */
  @Post("pagamento")
  criarPagamento(
    @ComercianteAtual() comercianteId: string,
    @Body() dto: CriarPagamentoDto,
  ) {
    return this.transacoesService.criarPagamento(comercianteId, dto);
  }

  /** GET /transacoes/cliente/:clienteId — extrato completo, mais recente primeiro */
  @Get("cliente/:clienteId")
  listarExtrato(
    @ComercianteAtual() comercianteId: string,
    @Param("clienteId", ParseUUIDPipe) clienteId: string,
  ) {
    return this.transacoesService.listarExtrato(comercianteId, clienteId);
  }

  /** GET /transacoes/:id — detalhe de UMA transação específica, com seus itens.
   * Usado pela tela de "detalhe da compra" (clicar numa linha do histórico). */
  @Get(":id")
  buscarPorId(
    @ComercianteAtual() comercianteId: string,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.transacoesService.buscarPorId(comercianteId, id);
  }
}
