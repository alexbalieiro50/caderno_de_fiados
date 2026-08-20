import { Body, Controller, Get, Patch, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { Throttle } from "@nestjs/throttler";
import { AuthService } from "./auth.service";
import {
  LoginDto,
  RegistrarComercianteDto,
  AtualizarPerfilDto,
} from "./dto/auth.dto";
import { ComercianteAtual } from "../common/decorators/comerciante-atual.decorator";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** POST /auth/registrar — cria a conta do comerciante (dono da loja).
   * Limite apertado: 5 tentativas por minuto por IP, contra criação em massa de contas. */
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post("registrar")
  registrar(@Body() dto: RegistrarComercianteDto) {
    return this.authService.registrar(dto);
  }

  /** POST /auth/login — retorna { token } a ser salvo no localStorage do PWA.
   * Limite apertado: 5 tentativas por minuto por IP, contra força bruta de senha. */
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  /** GET /auth/me — dados do comerciante logado (nome da loja, chave PIX etc) */
  @Get("me")
  @UseGuards(AuthGuard("jwt"))
  buscarPerfil(@ComercianteAtual() comercianteId: string) {
    return this.authService.buscarPerfil(comercianteId);
  }

  /** PATCH /auth/me — editar nome da loja, telefone e chave PIX */
  @Patch("me")
  @UseGuards(AuthGuard("jwt"))
  atualizarPerfil(
    @ComercianteAtual() comercianteId: string,
    @Body() dto: AtualizarPerfilDto,
  ) {
    return this.authService.atualizarPerfil(comercianteId, dto);
  }
}
