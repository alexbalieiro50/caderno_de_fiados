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
        preco: Prisma.Decimal;
        codigoBarras: string | null;
    } | null>;
    criar(comercianteId: string, dto: CriarProdutoDto): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        preco: Prisma.Decimal;
        codigoBarras: string | null;
    }>;
    listar(comercianteId: string, termoBusca?: string): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        preco: Prisma.Decimal;
        codigoBarras: string | null;
    }[]>;
    buscarPorId(comercianteId: string, produtoId: string): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        preco: Prisma.Decimal;
        codigoBarras: string | null;
    }>;
    atualizar(comercianteId: string, produtoId: string, dto: AtualizarProdutoDto): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        preco: Prisma.Decimal;
        codigoBarras: string | null;
    }>;
    remover(comercianteId: string, produtoId: string): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        preco: Prisma.Decimal;
        codigoBarras: string | null;
    }>;
}
