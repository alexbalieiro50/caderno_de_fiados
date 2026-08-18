import { createParamDecorator, ExecutionContext } from "@nestjs/common";

/**
 * Extrai o id do comerciante autenticado, populado pela JwtStrategy
 * em request.user após validar o token.
 *
 * Uso: async criarCompra(@ComercianteAtual() comercianteId: string, ...)
 */
export const ComercianteAtual = createParamDecorator((_data: unknown, ctx: ExecutionContext): string => {
  const request = ctx.switchToHttp().getRequest();
  return request.user.comercianteId;
});
