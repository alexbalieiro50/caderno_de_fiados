import { AuthService } from "./auth.service";
import { LoginDto, RegistrarComercianteDto, AtualizarPerfilDto } from "./dto/auth.dto";
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
}
