import { RelatoriosService } from "./relatorios.service";
export declare class RelatoriosController {
    private readonly relatoriosService;
    constructor(relatoriosService: RelatoriosService);
    resumo(comercianteId: string, dataInicioStr?: string, dataFimStr?: string): Promise<import("./relatorios.service").ResumoFinanceiro>;
}
