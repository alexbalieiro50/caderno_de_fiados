import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import {
  LoginDto,
  RegistrarComercianteDto,
  AtualizarPerfilDto,
} from "./dto/auth.dto";

// Hash "morto" só pra gastar o mesmo tempo de CPU do bcrypt.compare() quando o e-mail
// não existe — sem isso, login com e-mail inexistente responde bem mais rápido que
// com e-mail existente + senha errada, e esse tempo de resposta vaza informação
// (um atacante consegue descobrir quais e-mails têm conta, testando um por um).
// (Hash de exemplo público — não corresponde a nenhuma senha real, só serve de "peso morto".)
const HASH_FALSO =
  "$2b$12$CwTycUXWue0Thq9StjUM0uJ8i.ZK7yqLM/UnMr5c9RbUJBaXKF7hy";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async registrar(dto: RegistrarComercianteDto) {
    const existente = await this.prisma.comerciante.findUnique({
      where: { email: dto.email },
    });
    if (existente) throw new ConflictException("E-mail já cadastrado.");

    const senhaHash = await bcrypt.hash(dto.senha, 12);

    try {
      const comerciante = await this.prisma.comerciante.create({
        data: {
          nomeLoja: dto.nomeLoja,
          email: dto.email,
          senhaHash,
          telefone: dto.telefone,
        },
      });
      return this.gerarToken(comerciante.id, comerciante.email);
    } catch (err) {
      // P2002 = violação de constraint única — pode acontecer se dois cadastros com o
      // mesmo e-mail chegarem quase ao mesmo tempo (a checagem acima sozinha não evita
      // isso, é só uma otimização; quem garante de verdade é o índice único no banco).
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        throw new ConflictException("E-mail já cadastrado.");
      }
      throw err;
    }
  }

  async login(dto: LoginDto) {
    const comerciante = await this.prisma.comerciante.findUnique({
      where: { email: dto.email },
    });

    // Sempre roda o bcrypt.compare, mesmo se o e-mail não existir — contra o comerciante
    // não existir, comparamos com um hash falso só pra gastar o mesmo tempo de CPU.
    const senhaValida = await bcrypt.compare(
      dto.senha,
      comerciante?.senhaHash ?? HASH_FALSO,
    );

    if (!comerciante || !senhaValida) {
      throw new UnauthorizedException("E-mail ou senha inválidos.");
    }

    return this.gerarToken(comerciante.id, comerciante.email);
  }

  /** GET /auth/me — usado pelo frontend pra trazer nome da loja e chave PIX de verdade,
   * em vez de valores fixos no código (usados no PDF e na mensagem de cobrança do WhatsApp). */
  async buscarPerfil(comercianteId: string) {
    const comerciante = await this.prisma.comerciante.findUnique({
      where: { id: comercianteId },
      select: {
        id: true,
        nomeLoja: true,
        email: true,
        telefone: true,
        chavePix: true,
      },
    });
    if (!comerciante)
      throw new NotFoundException("Comerciante não encontrado.");
    return comerciante;
  }

  async atualizarPerfil(comercianteId: string, dto: AtualizarPerfilDto) {
    return this.prisma.comerciante.update({
      where: { id: comercianteId },
      data: dto,
      select: {
        id: true,
        nomeLoja: true,
        email: true,
        telefone: true,
        chavePix: true,
      },
    });
  }

  private gerarToken(comercianteId: string, email: string) {
    const token = this.jwtService.sign({ sub: comercianteId, email });
    return { token };
  }
}
