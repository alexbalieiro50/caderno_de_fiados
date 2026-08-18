import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto, RegistrarComercianteDto, AtualizarPerfilDto } from "./dto/auth.dto";
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    registrar(dto: RegistrarComercianteDto): Promise<{
        token: string;
    }>;
    login(dto: LoginDto): Promise<{
        token: string;
    }>;
    buscarPerfil(comercianteId: string): Promise<{
        telefone: string | null;
        id: string;
        nomeLoja: string;
        email: string;
        chavePix: string | null;
    }>;
    atualizarPerfil(comercianteId: string, dto: AtualizarPerfilDto): Promise<{
        telefone: string | null;
        id: string;
        nomeLoja: string;
        email: string;
        chavePix: string | null;
    }>;
    private gerarToken;
}
