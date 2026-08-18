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
  const { telefoneCliente, nomeCliente, saldoDevedor, chavePix, nomeLoja } = params;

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
