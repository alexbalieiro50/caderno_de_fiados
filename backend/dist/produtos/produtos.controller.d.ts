import { ProdutosService } from "./produtos.service";
import { CriarProdutoDto, AtualizarProdutoDto } from "./dto/produto.dto";
export declare class ProdutosController {
    private readonly produtosService;
    constructor(produtosService: ProdutosService);
    buscarPorCodigo(comercianteId: string, codigo: string): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        preco: import("@prisma/client/runtime/library").Decimal;
        codigoBarras: string | null;
    }>;
    listar(comercianteId: string, busca?: string): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        preco: import("@prisma/client/runtime/library").Decimal;
        codigoBarras: string | null;
    }[]>;
    buscarPorId(comercianteId: string, id: string): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        preco: import("@prisma/client/runtime/library").Decimal;
        codigoBarras: string | null;
    }>;
    criar(comercianteId: string, dto: CriarProdutoDto): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        preco: import("@prisma/client/runtime/library").Decimal;
        codigoBarras: string | null;
    }>;
    atualizar(comercianteId: string, id: string, dto: AtualizarProdutoDto): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        preco: import("@prisma/client/runtime/library").Decimal;
        codigoBarras: string | null;
    }>;
    remover(comercianteId: string, id: string): Promise<{
        nome: string;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
        preco: import("@prisma/client/runtime/library").Decimal;
        codigoBarras: string | null;
    }>;
}
