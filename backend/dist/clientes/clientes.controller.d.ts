import { ClientesService } from "./clientes.service";
import { TransacoesService } from "../transacoes/transacoes.service";
import { CriarClienteDto, AtualizarClienteDto } from "./dto/cliente.dto";
export declare class ClientesController {
    private readonly clientesService;
    private readonly transacoesService;
    constructor(clientesService: ClientesService, transacoesService: TransacoesService);
    listar(comercianteId: string, busca?: string): Promise<import("./clientes.service").ClienteComSaldo[]>;
    buscarPorId(comercianteId: string, id: string): Promise<{
        nome: string;
        apelido: string | null;
        telefone: string | null;
        observacao: string | null;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
    }>;
    saldo(comercianteId: string, id: string): Promise<{
        saldo: number;
    }>;
    criar(comercianteId: string, dto: CriarClienteDto): Promise<{
        nome: string;
        apelido: string | null;
        telefone: string | null;
        observacao: string | null;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
    }>;
    atualizar(comercianteId: string, id: string, dto: AtualizarClienteDto): Promise<{
        nome: string;
        apelido: string | null;
        telefone: string | null;
        observacao: string | null;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
    }>;
    remover(comercianteId: string, id: string): Promise<{
        nome: string;
        apelido: string | null;
        telefone: string | null;
        observacao: string | null;
        id: string;
        ativo: boolean;
        createdAt: Date;
        updatedAt: Date;
        comercianteId: string;
    }>;
}
