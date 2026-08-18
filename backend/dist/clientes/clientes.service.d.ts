import { PrismaService } from "../prisma/prisma.service";
import { CriarClienteDto, AtualizarClienteDto } from "./dto/cliente.dto";
export interface ClienteComSaldo {
    id: string;
    nome: string;
    apelido: string | null;
    telefone: string | null;
    saldoDevedor: number;
}
export declare class ClientesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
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
    atualizar(comercianteId: string, clienteId: string, dto: AtualizarClienteDto): Promise<{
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
    remover(comercianteId: string, clienteId: string): Promise<{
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
    buscarPorId(comercianteId: string, clienteId: string): Promise<{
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
    listarComSaldo(comercianteId: string, termoBusca?: string): Promise<ClienteComSaldo[]>;
    private buscarPorNomeFuzzy;
    private buscarOuFalhar;
}
