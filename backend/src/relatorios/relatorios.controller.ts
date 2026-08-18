import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { RelatoriosService } from "./relatorios.service";
import { ComercianteAtual } from "../common/decorators/comerciante-atual.decorator";

function inicioDoDia(data = new Date()): Date {
  const d = new Date(data);
  d.setHours(0, 0, 0, 0);
  return d;
}

function fimDoDia(data = new Date()): Date {
  const d = new Date(data);
  d.setHours(23, 59, 59, 999);
  return d;
}

@Controller("relatorios")
@UseGuards(AuthGuard("jwt"))
export class RelatoriosController {
  constructor(private readonly relatoriosService: RelatoriosService) {}

  /**
   * GET /relatorios/resumo?dataInicio=2026-08-01&dataFim=2026-08-16
   * Sem os parâmetros, assume "hoje" (meia-noite até 23:59:59) — o frontend
   * calcula os presets "hoje/semana/mês" e manda as datas prontas.
   */
  @Get("resumo")
  resumo(
    @ComercianteAtual() comercianteId: string,
    @Query("dataInicio") dataInicioStr?: string,
    @Query("dataFim") dataFimStr?: string,
  ) {
    const dataInicio = dataInicioStr ? new Date(dataInicioStr) : inicioDoDia();
    const dataFim = dataFimStr ? new Date(dataFimStr) : fimDoDia();
    return this.relatoriosService.resumo(comercianteId, dataInicio, dataFim);
  }
}
