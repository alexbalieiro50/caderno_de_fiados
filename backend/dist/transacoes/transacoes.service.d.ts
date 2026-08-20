import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CriarCompraDto, CriarPagamentoDto } from "./dto/transacao.dto";
export declare class TransacoesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    criarCompra(comercianteId: string, dto: CriarCompraDto): Promise<{
        itens: {
            id: string;
            produtoId: string | null;
            descricao: string;
            quantidade: Prisma.Decimal;
            precoUnitario: Prisma.Decimal;
            subtotal: Prisma.Decimal;
            transacaoId: string;
        }[];
    } & {
        observacao: string | null;
        id: string;
        createdAt: Date;
        comercianteId: string;
        clienteId: string;
        tipo: import(".prisma/client").$Enums.TipoTransacao;
        valorTotal: Prisma.Decimal;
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
            valorTotal: Prisma.Decimal;
            formaPagamento: import(".prisma/client").$Enums.FormaPagamento | null;
        };
        saldoAtual: number;
    }>;
    calcularSaldo(comercianteId: string, clienteId: string): Promise<number>;
    listarExtrato(comercianteId: string, clienteId: string): Promise<({
        itens: {
            id: string;
            produtoId: string | null;
            descricao: string;
            quantidade: Prisma.Decimal;
            precoUnitario: Prisma.Decimal;
            subtotal: Prisma.Decimal;
            transacaoId: string;
        }[];
    } & {
        observacao: string | null;
        id: string;
        createdAt: Date;
        comercianteId: string;
        clienteId: string;
        tipo: import(".prisma/client").$Enums.TipoTransacao;
        valorTotal: Prisma.Decimal;
        formaPagamento: import(".prisma/client").$Enums.FormaPagamento | null;
    })[]>;
    buscarPorId(comercianteId: string, transacaoId: string): Promise<{
        cliente: {
            nome: string;
        };
        itens: {
            id: string;
            produtoId: string | null;
            descricao: string;
            quantidade: Prisma.Decimal;
            precoUnitario: Prisma.Decimal;
            subtotal: Prisma.Decimal;
            transacaoId: string;
        }[];
    } & {
        observacao: string | null;
        id: string;
        createdAt: Date;
        comercianteId: string;
        clienteId: string;
        tipo: import(".prisma/client").$Enums.TipoTransacao;
        valorTotal: Prisma.Decimal;
        formaPagamento: import(".prisma/client").$Enums.FormaPagamento | null;
    }>;
    private garantirClienteDoComerciante;
}
