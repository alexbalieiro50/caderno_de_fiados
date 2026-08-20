import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { obterJwtSecret } from "../../jwt-secret";

interface JwtPayload {
  sub: string; // comercianteId
  email: string;
}

/**
 * Valida o Bearer token enviado pelo frontend (lib/api.ts).
 * O retorno deste método vira `request.user`, de onde o decorator
 * @ComercianteAtual() extrai o comercianteId.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: obterJwtSecret(),
    });
  }

  async validate(payload: JwtPayload) {
    return { comercianteId: payload.sub, email: payload.email };
  }
}
