import { PrismaService } from "../prisma/prisma.service";
export interface ProdutoMaisVendido {
    descricao: string;
    quantidadeVendida: number;
    totalVendido: number;
}
export interface ClienteDevedor {
    id: string;
    nome: string;
    saldoDevedor: number;
}
export interface ResumoFinanceiro {
    periodo: {
        dataInicio: string;
        dataFim: string;
    };
    totalVendido: number;
    numeroVendas: number;
    ticketMedio: number;
    totalRecebido: number;
    saldoTotalEmAberto: number;
    totalClientesAtivos: number;
    produtosMaisVendidos: ProdutoMaisVendido[];
    maioresDevedores: ClienteDevedor[];
}
export declare class RelatoriosService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    resumo(comercianteId: string, dataInicio: Date, dataFim: Date): Promise<ResumoFinanceiro>;
    private calcularSaldoTotalEmAberto;
    private produtosMaisVendidos;
    private maioresDevedores;
}
