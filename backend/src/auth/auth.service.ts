import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto, RegistrarComercianteDto, AtualizarPerfilDto } from "./dto/auth.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  async registrar(dto: RegistrarComercianteDto) {
    const existente = await this.prisma.comerciante.findUnique({ where: { email: dto.email } });
    if (existente) throw new ConflictException("E-mail já cadastrado.");

    const senhaHash = await bcrypt.hash(dto.senha, 10);
    const comerciante = await this.prisma.comerciante.create({
      data: { nomeLoja: dto.nomeLoja, email: dto.email, senhaHash, telefone: dto.telefone },
    });

    return this.gerarToken(comerciante.id, comerciante.email);
  }

  async login(dto: LoginDto) {
    const comerciante = await this.prisma.comerciante.findUnique({ where: { email: dto.email } });
    if (!comerciante) throw new UnauthorizedException("E-mail ou senha inválidos.");

    const senhaValida = await bcrypt.compare(dto.senha, comerciante.senhaHash);
    if (!senhaValida) throw new UnauthorizedException("E-mail ou senha inválidos.");

    return this.gerarToken(comerciante.id, comerciante.email);
  }

  /** GET /auth/me — usado pelo frontend pra trazer nome da loja e chave PIX de verdade,
   * em vez de valores fixos no código (usados no PDF e na mensagem de cobrança do WhatsApp). */
  async buscarPerfil(comercianteId: string) {
    const comerciante = await this.prisma.comerciante.findUnique({
      where: { id: comercianteId },
      select: { id: true, nomeLoja: true, email: true, telefone: true, chavePix: true },
    });
    if (!comerciante) throw new NotFoundException("Comerciante não encontrado.");
    return comerciante;
  }

  async atualizarPerfil(comercianteId: string, dto: AtualizarPerfilDto) {
    return this.prisma.comerciante.update({
      where: { id: comercianteId },
      data: dto,
      select: { id: true, nomeLoja: true, email: true, telefone: true, chavePix: true },
    });
  }

  private gerarToken(comercianteId: string, email: string) {
    const token = this.jwtService.sign({ sub: comercianteId, email });
    return { token };
  }
}
