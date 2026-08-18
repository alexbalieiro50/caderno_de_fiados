import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ClientesService } from "./clientes.service";
import { TransacoesService } from "../transacoes/transacoes.service";
import { CriarClienteDto, AtualizarClienteDto } from "./dto/cliente.dto";
import { ComercianteAtual } from "../common/decorators/comerciante-atual.decorator";

@Controller("clientes")
@UseGuards(AuthGuard("jwt"))
export class ClientesController {
  constructor(
    private readonly clientesService: ClientesService,
    private readonly transacoesService: TransacoesService
  ) {}

  /** GET /clientes?busca=maria — lista com saldo devedor, com busca fuzzy opcional */
  @Get()
  listar(@ComercianteAtual() comercianteId: string, @Query("busca") busca?: string) {
    return this.clientesService.listarComSaldo(comercianteId, busca);
  }

  @Get(":id")
  buscarPorId(@ComercianteAtual() comercianteId: string, @Param("id", ParseUUIDPipe) id: string) {
    return this.clientesService.buscarPorId(comercianteId, id);
  }

  /** GET /clientes/:id/saldo — saldo devedor isolado (usado no header da tela de venda) */
  @Get(":id/saldo")
  async saldo(@ComercianteAtual() comercianteId: string, @Param("id", ParseUUIDPipe) id: string) {
    const saldo = await this.transacoesService.calcularSaldo(comercianteId, id);
    return { saldo };
  }

  @Post()
  criar(@ComercianteAtual() comercianteId: string, @Body() dto: CriarClienteDto) {
    return this.clientesService.criar(comercianteId, dto);
  }

  @Patch(":id")
  atualizar(
    @ComercianteAtual() comercianteId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: AtualizarClienteDto
  ) {
    return this.clientesService.atualizar(comercianteId, id, dto);
  }

  @Delete(":id")
  remover(@ComercianteAtual() comercianteId: string, @Param("id", ParseUUIDPipe) id: string) {
    return this.clientesService.remover(comercianteId, id);
  }
}
