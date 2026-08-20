import { TransacoesService } from "./transacoes.service";
import { CriarCompraDto, CriarPagamentoDto } from "./dto/transacao.dto";
export declare class TransacoesController {
    private readonly transacoesService;
    constructor(transacoesService: TransacoesService);
    criarCompra(comercianteId: string, dto: CriarCompraDto): Promise<{
        itens: {
            id: string;
            produtoId: string | null;
            descricao: string;
            quantidade: import("@prisma/client/runtime/library").Decimal;
            precoUnitario: import("@prisma/client/runtime/library").Decimal;
            subtotal: import("@prisma/client/runtime/library").Decimal;
            transacaoId: string;
        }[];
    } & {
        observacao: string | null;
        id: string;
        createdAt: Date;
        comercianteId: string;
        clienteId: string;
        tipo: import(".prisma/client").$Enums.TipoTransacao;
        valorTotal: import("@prisma/client/runtime/library").Decimal;
        formaPagamento: import(".prisma/client").$Enums.FormaPagamento | null;
    }>;
    criarPagamento(comercianteId: string, dto: CriarPagamentoDto): Promise<{
        transacao: {
            observacao: string | null;
            id: string;
            createdAt: Date;
            comercianteId: string;
            clienteId: string;
            tipo: import(".prisma/client").$Enums.TipoTransacao;
            valorTotal: import("@prisma/client/runtime/library").Decimal;
            formaPagamento: import(".prisma/client").$Enums.FormaPagamento | null;
        };
        saldoAtual: number;
    }>;
    listarExtrato(comercianteId: string, clienteId: string): Promise<({
        itens: {
            id: string;
            produtoId: string | null;
            descricao: string;
            quantidade: import("@prisma/client/runtime/library").Decimal;
            precoUnitario: import("@prisma/client/runtime/library").Decimal;
            subtotal: import("@prisma/client/runtime/library").Decimal;
            transacaoId: string;
        }[];
    } & {
        observacao: string | null;
        id: string;
        createdAt: Date;
        comercianteId: string;
        clienteId: string;
        tipo: import(".prisma/client").$Enums.TipoTransacao;
        valorTotal: import("@prisma/client/runtime/library").Decimal;
        formaPagamento: import(".prisma/client").$Enums.FormaPagamento | null;
    })[]>;
    buscarPorId(comercianteId: string, id: string): Promise<{
        cliente: {
            nome: string;
        };
        itens: {
            id: string;
            produtoId: string | null;
            descricao: string;
            quantidade: import("@prisma/client/runtime/library").Decimal;
            precoUnitario: import("@prisma/client/runtime/library").Decimal;
            subtotal: import("@prisma/client/runtime/library").Decimal;
            transacaoId: string;
        }[];
    } & {
        observacao: string | null;
        id: string;
        createdAt: Date;
        comercianteId: string;
        clienteId: string;
        tipo: import(".prisma/client").$Enums.TipoTransacao;
        valorTotal: import("@prisma/client/runtime/library").Decimal;
        formaPagamento: import(".prisma/client").$Enums.FormaPagamento | null;
    }>;
}
