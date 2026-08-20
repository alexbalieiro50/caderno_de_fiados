export function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatarDataHora(data: Date | string): string {
  return new Date(data).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Formata telefone brasileiro enquanto o usuário digita: (11) 91234-5678 ou (11) 1234-5678.
 * Usar no onChange do input — sempre reformata a string inteira a cada tecla,
 * então funciona bem mesmo colando um número pronto ou apagando no meio.
 */
export function formatarTelefoneInput(valor: string): string {
  const digitos = valor.replace(/\D/g, "").slice(0, 11); // no máx. 11 dígitos (DDD + 9 + número)

  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 6)
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  if (digitos.length <= 10)
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
}

/** Extrai só os dígitos — é isso que deve ser salvo/enviado pro backend, nunca a versão formatada. */
export function apenasDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** Um telefone brasileiro válido tem 10 dígitos (fixo, com DDD) ou 11 (celular, com DDD e 9). */
export function telefoneValido(valor: string): boolean {
  const digitos = apenasDigitos(valor);
  return digitos.length === 10 || digitos.length === 11;
}

/**
 * Monta o link wa.me com a mensagem de cobrança já preenchida,
 * incluindo saldo devedor e chave PIX do comerciante.
 */
export function montarLinkCobrancaWhatsApp(params: {
  telefoneCliente: string; // formato: 5511999999999 (só dígitos, com DDI)
  nomeCliente: string;
  saldoDevedor: number;
  chavePix?: string;
  nomeLoja: string;
}): string {
  const { telefoneCliente, nomeCliente, saldoDevedor, chavePix, nomeLoja } =
    params;

  const linhas = [
    `Olá ${nomeCliente}! Aqui é da ${nomeLoja}.`,
    `Seu saldo em aberto é de ${formatarMoeda(saldoDevedor)}.`,
  ];
  if (chavePix) linhas.push(`Chave PIX para pagamento: ${chavePix}`);
  linhas.push("Qualquer dúvida, estou à disposição 🙂");

  const mensagem = encodeURIComponent(linhas.join("\n"));
  const telefoneLimpo = telefoneCliente.replace(/\D/g, "");

  return `https://wa.me/${telefoneLimpo}?text=${mensagem}`;
}
