import { PrismaService } from "../prisma/prisma.service";
import { CriarProdutoDto, AtualizarProdutoDto } from "./dto/produto.dto";
import { Prisma } from "@prisma/client";
export declare class ProdutosService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    buscarPorCodigoBarras(comercianteId: string, codigoBarras: string): Promise<{
        id: string;
        comercianteId: string;
        codigoBarras: string | null;
        nome: string;
        preco: Prisma.Decimal;
        estoque: number;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
    } | null>;
    criar(comercianteId: string, dto: CriarProdutoDto): Promise<{
        id: string;
        comercianteId: string;
        codigoBarras: string | null;
        nome: string;
        preco: Prisma.Decimal;
        estoque: number;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    listar(comercianteId: string, termoBusca?: string): Promise<{
        id: string;
        comercianteId: string;
        codigoBarras: string | null;
        nome: string;
        preco: Prisma.Decimal;
        estoque: number;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    buscarPorId(comercianteId: string, produtoId: string): Promise<{
        id: string;
        comercianteId: string;
        codigoBarras: string | null;
        nome: string;
        preco: Prisma.Decimal;
        estoque: number;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    atualizar(comercianteId: string, produtoId: string, dto: AtualizarProdutoDto): Promise<{
        id: string;
        comercianteId: string;
        codigoBarras: string | null;
        nome: string;
        preco: Prisma.Decimal;
        estoque: number;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remover(comercianteId: string, produtoId: string): Promise<{
        id: string;
        comercianteId: string;
        codigoBarras: string | null;
        nome: string;
        preco: Prisma.Decimal;
        estoque: number;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
