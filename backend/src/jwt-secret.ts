/**
 * Centraliza a leitura do JWT_SECRET. Antes, cada lugar que precisava dele tinha
 * seu próprio fallback (`?? "troque-esta-chave-em-producao"`) — se alguém esquecesse
 * de configurar a variável de ambiente em produção (fácil de acontecer, ex: Render),
 * o sistema silenciosamente aceitava tokens assinados com uma chave conhecida e
 * escrita no próprio código-fonte, o que permite forjar login pra qualquer comerciante.
 *
 * Agora: falta a variável -> a aplicação recusa iniciar, com uma mensagem clara,
 * em vez de rodar "funcionando" só que insegura.
 */
export function obterJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.trim().length === 0) {
    throw new Error(
      "JWT_SECRET não está configurado. Defina essa variável de ambiente antes de iniciar o servidor " +
        "(gere uma string aleatória longa, ex: `openssl rand -base64 48`, e configure no .env local " +
        "ou nas variáveis de ambiente do serviço em produção, tipo Render).",
    );
  }

  if (secret.length < 32) {
    throw new Error(
      "JWT_SECRET está fraco demais (menos de 32 caracteres). Use uma string aleatória mais longa.",
    );
  }

  return secret;
}
