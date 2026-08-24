import { PrismaService } from "../prisma/prisma.service";
import { CriarProdutoDto, AtualizarProdutoDto } from "./dto/produto.dto";
import { Prisma } from "@prisma/client";
export declare class ProdutosService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    buscarPorCodigoBarras(comercianteId: string, codigoBarras: string): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        codigoBarras: string | null;
        preco: Prisma.Decimal;
        estoque: number;
    } | null>;
    criar(comercianteId: string, dto: CriarProdutoDto): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        codigoBarras: string | null;
        preco: Prisma.Decimal;
        estoque: number;
    }>;
    listar(comercianteId: string, termoBusca?: string): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        codigoBarras: string | null;
        preco: Prisma.Decimal;
        estoque: number;
    }[]>;
    buscarPorId(comercianteId: string, produtoId: string): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        codigoBarras: string | null;
        preco: Prisma.Decimal;
        estoque: number;
    }>;
    atualizar(comercianteId: string, produtoId: string, dto: AtualizarProdutoDto): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        codigoBarras: string | null;
        preco: Prisma.Decimal;
        estoque: number;
    }>;
    remover(comercianteId: string, produtoId: string): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        codigoBarras: string | null;
        preco: Prisma.Decimal;
        estoque: number;
    }>;
}
