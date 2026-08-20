"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.obterJwtSecret = obterJwtSecret;
function obterJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.trim().length === 0) {
        throw new Error("JWT_SECRET não está configurado. Defina essa variável de ambiente antes de iniciar o servidor " +
            "(gere uma string aleatória longa, ex: `openssl rand -base64 48`, e configure no .env local " +
            "ou nas variáveis de ambiente do serviço em produção, tipo Render).");
    }
    if (secret.length < 32) {
        throw new Error("JWT_SECRET está fraco demais (menos de 32 caracteres). Use uma string aleatória mais longa.");
    }
    return secret;
}
//# sourceMappingURL=jwt-secret.js.map