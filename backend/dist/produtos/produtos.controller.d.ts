import { ProdutosService } from "./produtos.service";
import { CriarProdutoDto, AtualizarProdutoDto } from "./dto/produto.dto";
export declare class ProdutosController {
    private readonly produtosService;
    constructor(produtosService: ProdutosService);
    buscarPorCodigo(comercianteId: string, codigo: string): Promise<{
        id: string;
        comercianteId: string;
        codigoBarras: string | null;
        nome: string;
        preco: import("@prisma/client/runtime/library").Decimal;
        estoque: number;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    listar(comercianteId: string, busca?: string): Promise<{
        id: string;
        comercianteId: string;
        codigoBarras: string | null;
        nome: string;
        preco: import("@prisma/client/runtime/library").Decimal;
        estoque: number;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    buscarPorId(comercianteId: string, id: string): Promise<{
        id: string;
        comercianteId: string;
        codigoBarras: string | null;
        nome: string;
        preco: import("@prisma/client/runtime/library").Decimal;
        estoque: number;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    criar(comercianteId: string, dto: CriarProdutoDto): Promise<{
        id: string;
        comercianteId: string;
        codigoBarras: string | null;
        nome: string;
        preco: import("@prisma/client/runtime/library").Decimal;
        estoque: number;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    atualizar(comercianteId: string, id: string, dto: AtualizarProdutoDto): Promise<{
        id: string;
        comercianteId: string;
        codigoBarras: string | null;
        nome: string;
        preco: import("@prisma/client/runtime/library").Decimal;
        estoque: number;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remover(comercianteId: string, id: string): Promise<{
        id: string;
        comercianteId: string;
        codigoBarras: string | null;
        nome: string;
        preco: import("@prisma/client/runtime/library").Decimal;
        estoque: number;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
