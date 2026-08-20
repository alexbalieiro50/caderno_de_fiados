import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatarDataHora, formatarMoeda } from "./formatters";

export interface TransacaoExtrato {
  tipo: "COMPRA" | "PAGAMENTO";
  valorTotal: number;
  createdAt: string;
  itens?: { descricao: string; quantidade: number; precoUnitario: number }[];
}

interface GerarExtratoPdfParams {
  nomeLoja: string;
  nomeCliente: string;
  saldoDevedor: number;
  transacoes: TransacaoExtrato[];
}

/**
 * Gera o PDF do extrato do cliente inteiramente no navegador (sem round-trip
 * ao servidor) e dispara o download. Retorna o Blob também, caso o chamador
 * queira anexar em outro fluxo (ex: compartilhar via Web Share API).
 */
export function gerarExtratoPDF({
  nomeLoja,
  nomeCliente,
  saldoDevedor,
  transacoes,
}: GerarExtratoPdfParams): Blob {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text(nomeLoja, 14, 18);

  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Extrato de fiado — ${nomeCliente}`, 14, 26);
  doc.text(`Emitido em ${formatarDataHora(new Date())}`, 14, 32);

  doc.setFontSize(13);
  doc.setTextColor(
    saldoDevedor > 0 ? 200 : 20,
    saldoDevedor > 0 ? 40 : 120,
    40,
  );
  doc.text(`Saldo devedor atual: ${formatarMoeda(saldoDevedor)}`, 14, 42);
  doc.setTextColor(0);

  // Achata as transações (compras e pagamentos) numa única tabela cronológica
  const linhas = transacoes.map((t) => {
    const descricao =
      t.tipo === "COMPRA"
        ? (t.itens ?? [])
            .map((i) => `${i.quantidade}x ${i.descricao}`)
            .join(", ")
        : "Pagamento recebido";

    const valorFormatado =
      t.tipo === "COMPRA"
        ? `+ ${formatarMoeda(t.valorTotal)}`
        : `- ${formatarMoeda(t.valorTotal)}`;

    return [formatarDataHora(t.createdAt), descricao, valorFormatado];
  });

  autoTable(doc, {
    startY: 50,
    head: [["Data", "Descrição", "Valor"]],
    body: linhas,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [15, 23, 42] }, // slate-900, alinhado ao theme_color do manifest
    columnStyles: { 2: { halign: "right" } },
  });

  const blob = doc.output("blob");
  doc.save(`extrato-${nomeCliente.replace(/\s+/g, "-").toLowerCase()}.pdf`);
  return blob;
}

interface CompraParaConferencia {
  createdAt: string;
  itens: { descricao: string; quantidade: number; precoUnitario: number }[];
}

interface GerarExtratoComprasPdfParams {
  nomeLoja: string;
  nomeCliente: string;
  compras: CompraParaConferencia[];
}

/**
 * PDF só das COMPRAS (sem pagamentos), com os itens de cada uma detalhados —
 * é o equivalente digital de "pedir a comanda pra conferir o que comprei",
 * antes de pagar. Diferente do gerarExtratoPDF (que mistura tudo numa tabela
 * cronológica), aqui cada compra vira um bloco separado com seus itens.
 */
export function gerarExtratoComprasPDF({
  nomeLoja,
  nomeCliente,
  compras,
}: GerarExtratoComprasPdfParams): Blob {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text(nomeLoja, 14, 18);

  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Conferência de compras — ${nomeCliente}`, 14, 26);
  doc.text(`Emitido em ${formatarDataHora(new Date())}`, 14, 32);
  doc.setTextColor(0);

  let y = 42;
  let totalGeral = 0;

  compras.forEach((compra, index) => {
    const totalCompra = compra.itens.reduce(
      (soma, i) => soma + i.quantidade * i.precoUnitario,
      0,
    );
    totalGeral += totalCompra;

    // Quebra de página se não sobrar espaço pro cabeçalho + pelo menos uma linha
    if (y > 260) {
      doc.addPage();
      y = 20;
    }

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`${index + 1}. ${formatarDataHora(compra.createdAt)}`, 14, y);
    doc.setFont("helvetica", "normal");
    y += 6;

    autoTable(doc, {
      startY: y,
      margin: { left: 14 },
      head: [["Item", "Qtd", "Preço un.", "Subtotal"]],
      body: compra.itens.map((i) => [
        i.descricao,
        String(i.quantidade),
        formatarMoeda(i.precoUnitario),
        formatarMoeda(i.quantidade * i.precoUnitario),
      ]),
      styles: { fontSize: 8.5, cellPadding: 2 },
      headStyles: { fillColor: [226, 232, 240], textColor: 30 }, // slate-200, mais discreto que o cabeçalho principal
      columnStyles: {
        1: { halign: "center" },
        2: { halign: "right" },
        3: { halign: "right" },
      },
    });

    // @ts-expect-error — lastAutoTable é injetado pelo plugin jspdf-autotable em runtime
    y = doc.lastAutoTable.finalY + 8;
  });

  if (y > 270) {
    doc.addPage();
    y = 20;
  }

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text(`Total em compras: ${formatarMoeda(totalGeral)}`, 14, y + 4);

  const blob = doc.output("blob");
  doc.save(`compras-${nomeCliente.replace(/\s+/g, "-").toLowerCase()}.pdf`);
  return blob;
}

interface ItemComprovante {
  descricao: string;
  quantidade: number;
  precoUnitario: number;
}

interface GerarComprovanteVendaParams {
  nomeLoja: string;
  nomeCliente: string;
  itens: ItemComprovante[];
  dataHora?: Date;
  /** Saldo devedor total do cliente DEPOIS desta compra (opcional, mas ajuda o comerciante) */
  saldoAposCompra?: number;
}

/**
 * Gera o comprovante de UMA venda específica — como a "notinha" que sai no caixa
 * de um supermercado: só os itens dessa compra e o total dela, nada do histórico.
 * Formato estreito (80mm), o padrão de bobina térmica, pra ficar com a cara certa
 * mesmo impresso numa impressora de cupom não fiscal comum de comércio pequeno.
 */
export function gerarComprovanteVenda({
  nomeLoja,
  nomeCliente,
  itens,
  dataHora = new Date(),
  saldoAposCompra,
}: GerarComprovanteVendaParams): Blob {
  const totalCompra = itens.reduce(
    (soma, i) => soma + i.quantidade * i.precoUnitario,
    0,
  );

  // 80mm de largura (padrão de bobina térmica) — altura calculada dinamicamente
  // pela quantidade de itens, pra não sobrar nem faltar papel em branco
  const larguraMm = 80;
  const alturaMm =
    60 + itens.length * 6 + (saldoAposCompra !== undefined ? 12 : 0);

  const doc = new jsPDF({ unit: "mm", format: [larguraMm, alturaMm] });
  const centro = larguraMm / 2;
  let y = 8;

  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text(nomeLoja, centro, y, { align: "center" });
  y += 5;

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text("Comprovante de fiado (não fiscal)", centro, y, { align: "center" });
  y += 4;
  doc.text(formatarDataHora(dataHora), centro, y, { align: "center" });
  y += 6;

  doc.setLineDashPattern([1, 1], 0);
  doc.line(4, y, larguraMm - 4, y);
  y += 5;

  doc.setFontSize(8.5);
  doc.text(`Cliente: ${nomeCliente}`, 4, y);
  y += 6;

  // Cabeçalho da lista de itens
  doc.setFont("helvetica", "bold");
  doc.text("Item", 4, y);
  doc.text("Total", larguraMm - 4, y, { align: "right" });
  y += 4;
  doc.setFont("helvetica", "normal");

  itens.forEach((item) => {
    const subtotal = item.quantidade * item.precoUnitario;
    // Quebra o nome se for muito comprido pra não estourar a largura da bobina
    const nomeItem =
      item.descricao.length > 26
        ? item.descricao.slice(0, 26) + "…"
        : item.descricao;

    doc.text(`${item.quantidade}x ${nomeItem}`, 4, y);
    doc.text(formatarMoeda(subtotal), larguraMm - 4, y, { align: "right" });
    y += 4;

    if (item.quantidade > 1) {
      doc.setFontSize(7);
      doc.setTextColor(120);
      doc.text(`  (${formatarMoeda(item.precoUnitario)} un.)`, 4, y);
      doc.setTextColor(0);
      doc.setFontSize(8.5);
      y += 3.5;
    }
  });

  y += 2;
  doc.setLineDashPattern([1, 1], 0);
  doc.line(4, y, larguraMm - 4, y);
  y += 6;

  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("TOTAL DESTA COMPRA", 4, y);
  y += 5;
  doc.setFontSize(13);
  doc.text(formatarMoeda(totalCompra), centro, y, { align: "center" });
  y += 6;

  if (saldoAposCompra !== undefined) {
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(120);
    doc.text(
      `Saldo total em aberto: ${formatarMoeda(saldoAposCompra)}`,
      centro,
      y,
      { align: "center" },
    );
    doc.setTextColor(0);
    y += 5;
  }

  doc.setFontSize(7);
  doc.setTextColor(150);
  doc.text(
    "Documento sem valor fiscal — controle interno de fiado",
    centro,
    y + 3,
    { align: "center" },
  );

  const blob = doc.output("blob");
  doc.save(
    `comprovante-${nomeCliente.replace(/\s+/g, "-").toLowerCase()}-${Date.now()}.pdf`,
  );
  return blob;
}
