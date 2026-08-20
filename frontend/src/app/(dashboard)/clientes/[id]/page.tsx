"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ScanLine,
  HandCoins,
  FileDown,
  MessageCircle,
  Pencil,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ModalPagamento } from "@/components/transacoes/ModalPagamento";
import {
  formatarDataHora,
  formatarMoeda,
  montarLinkCobrancaWhatsApp,
} from "@/lib/formatters";
import { gerarExtratoPDF, gerarExtratoComprasPDF } from "@/lib/pdf";
import {
  buscarClientePorId,
  buscarSaldoCliente,
  listarExtratoCliente,
  registrarPagamento,
  buscarPerfil,
  type Cliente,
  type TransacaoView,
  type PerfilComerciante,
} from "@/lib/api";
import { toast } from "@/components/ui/use-toast";
import { mensagemErro } from "@/lib/utils";

export default function ExtratoClientePage() {
  const { id: clienteId } = useParams<{ id: string }>();
  const router = useRouter();

  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [perfil, setPerfil] = useState<PerfilComerciante | null>(null);
  const [transacoes, setTransacoes] = useState<TransacaoView[]>([]);
  const [saldo, setSaldo] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [modalPagamentoAberto, setModalPagamentoAberto] = useState(false);

  useEffect(() => {
    async function carregar() {
      setCarregando(true);
      try {
        // As 4 chamadas não dependem uma da outra -> disparam em paralelo
        const [dadosCliente, extrato, { saldo: saldoAtual }, dadosPerfil] =
          await Promise.all([
            buscarClientePorId(clienteId),
            listarExtratoCliente(clienteId),
            buscarSaldoCliente(clienteId),
            buscarPerfil(),
          ]);
        setCliente(dadosCliente);
        setTransacoes(extrato);
        setSaldo(saldoAtual);
        setPerfil(dadosPerfil);
      } catch (err) {
        toast({
          title: "Erro ao carregar dados do cliente",
          description: mensagemErro(err),
          variant: "destructive",
        });
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [clienteId]);

  const handleConfirmarPagamento = async (
    valor: number,
    forma: "DINHEIRO" | "PIX" | "CARTAO" | "OUTRO",
  ) => {
    try {
      const { saldoAtual } = await registrarPagamento({
        clienteId,
        valor,
        formaPagamento: forma,
      });
      setSaldo(saldoAtual);
      toast({
        title: "Pagamento registrado",
        description: formatarMoeda(valor),
      });
    } catch (err) {
      toast({
        title: "Erro ao registrar pagamento",
        description: mensagemErro(err),
        variant: "destructive",
      });
    }
  };

  const handleGerarPDF = () => {
    if (!cliente) return;
    gerarExtratoPDF({
      nomeLoja: perfil?.nomeLoja ?? "Minha loja",
      nomeCliente: cliente.nome,
      saldoDevedor: saldo,
      // Decimal do Prisma chega como string via JSON -> convertemos para number aqui
      transacoes: transacoes.map((t) => ({
        tipo: t.tipo,
        valorTotal: Number(t.valorTotal),
        createdAt: t.createdAt,
        itens: t.itens?.map((i) => ({
          descricao: i.descricao,
          quantidade: Number(i.quantidade),
          precoUnitario: Number(i.precoUnitario),
        })),
      })),
    });
  };

  /** PDF só das compras (sem pagamentos), detalhado item a item — pra conferência
   * antes de pagar, tipo "pedir a comanda pra ver o que realmente comprei". */
  const handleGerarPDFCompras = () => {
    if (!cliente) return;
    const compras = transacoes.filter(
      (t) => t.tipo === "COMPRA" && t.itens && t.itens.length > 0,
    );

    if (compras.length === 0) {
      toast({ title: "Nenhuma compra registrada ainda" });
      return;
    }

    gerarExtratoComprasPDF({
      nomeLoja: perfil?.nomeLoja ?? "Minha loja",
      nomeCliente: cliente.nome,
      compras: compras.map((t) => ({
        createdAt: t.createdAt,
        itens: (t.itens ?? []).map((i) => ({
          descricao: i.descricao,
          quantidade: Number(i.quantidade),
          precoUnitario: Number(i.precoUnitario),
        })),
      })),
    });
  };

  const handleCobrarWhatsApp = () => {
    if (!cliente?.telefone) {
      toast({
        title: "Cliente sem telefone cadastrado",
        variant: "destructive",
      });
      return;
    }
    if (!perfil?.chavePix) {
      // Ainda funciona sem PIX (a mensagem só omite a linha da chave), mas avisamos
      // porque o comerciante provavelmente quer configurar isso pra cobrança ser mais direta.
      toast({
        title: "Chave PIX não configurada",
        description:
          "A cobrança vai sem a chave. Configure em Configurações > Dados da loja.",
      });
    }
    const link = montarLinkCobrancaWhatsApp({
      telefoneCliente: cliente.telefone,
      nomeCliente: cliente.nome,
      saldoDevedor: saldo,
      chavePix: perfil?.chavePix ?? undefined,
      nomeLoja: perfil?.nomeLoja ?? "Minha loja",
    });
    window.open(link, "_blank");
  };

  return (
    <div className="flex flex-col min-h-dvh bg-neutral-50">
      <header className="sticky top-0 z-10 bg-white border-b px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => router.push("/clientes")}
          className="p-1 -ml-1"
          aria-label="Voltar para clientes"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold flex-1 truncate">
          Detalhes do cliente
        </h1>
        <button
          onClick={() => router.push(`/clientes/${clienteId}/editar`)}
          className="p-2 text-neutral-400"
          aria-label="Editar cliente"
        >
          <Pencil className="w-4 h-4" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto pb-6">
        {/* Identificação do cliente — sem foto por enquanto, iniciais no lugar */}
        <div className="flex flex-col items-center pt-6 pb-2 px-4">
          <div className="w-16 h-16 rounded-full bg-neutral-200 flex items-center justify-center text-xl font-bold text-neutral-500 mb-3">
            {(cliente?.nome ?? "?").slice(0, 2).toUpperCase()}
          </div>
          <h2 className="text-lg font-bold">{cliente?.nome ?? "Cliente"}</h2>
          {cliente?.telefone && (
            <p className="text-sm text-neutral-500">{cliente.telefone}</p>
          )}
        </div>

        {/* Cartão de saldo em destaque */}
        <div className="mx-4 mt-3 bg-white rounded-2xl p-5 text-center shadow-sm">
          <p className="text-xs font-medium text-neutral-400 tracking-wide">
            SALDO EM ABERTO
          </p>
          <p
            className={`text-3xl font-bold mt-1 ${saldo > 0 ? "text-red-600" : "text-emerald-600"}`}
          >
            {formatarMoeda(saldo)}
          </p>
        </div>

        {/* 3 ações principais, grandes e com ícone — igual um caixa de loja de verdade */}
        <div className="grid grid-cols-3 gap-2 px-4 mt-4">
          <button
            onClick={handleCobrarWhatsApp}
            className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-white shadow-sm active:bg-neutral-50"
          >
            <div className="w-11 h-11 rounded-full bg-emerald-500 text-white flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-neutral-700">Cobrar</span>
          </button>

          <button
            onClick={() => router.push(`/clientes/${clienteId}/venda`)}
            className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-white shadow-sm active:bg-neutral-50"
          >
            <div className="w-11 h-11 rounded-full bg-neutral-900 text-white flex items-center justify-center">
              <ScanLine className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-neutral-700">
              Novo fiado
            </span>
          </button>

          <button
            onClick={() => setModalPagamentoAberto(true)}
            disabled={saldo <= 0}
            className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-white shadow-sm active:bg-neutral-50 disabled:opacity-40"
          >
            <div className="w-11 h-11 rounded-full bg-amber-500 text-white flex items-center justify-center">
              <HandCoins className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-neutral-700">
              Pagamento
            </span>
          </button>
        </div>

        {/* Ação secundária: extrato completo em PDF */}
        <div className="px-4 mt-3">
          <Button
            variant="outline"
            className="w-full h-11 rounded-xl text-sm"
            onClick={handleGerarPDF}
          >
            <FileDown className="w-4 h-4 mr-2" />
            Baixar extrato completo em PDF
          </Button>
          <Button
            variant="ghost"
            className="w-full h-11 rounded-xl text-sm text-neutral-500 mt-1"
            onClick={handleGerarPDFCompras}
          >
            <FileDown className="w-4 h-4 mr-2" />
            PDF só das compras (conferência)
          </Button>
        </div>

        {/* Histórico */}
        <div className="px-4 mt-6 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-700">
              Histórico
            </h3>
          </div>

          {carregando && (
            <p className="text-sm text-neutral-400 py-8 text-center">
              Carregando...
            </p>
          )}

          {!carregando && transacoes.length === 0 && (
            <p className="text-sm text-neutral-400 py-8 text-center">
              Nenhuma movimentação ainda.
            </p>
          )}

          {transacoes.map((t) => {
            const clicavel = t.tipo === "COMPRA";
            return (
              <div
                key={t.id}
                onClick={
                  clicavel
                    ? () => router.push(`/clientes/${clienteId}/compra/${t.id}`)
                    : undefined
                }
                className={`bg-white rounded-xl px-3 py-2.5 shadow-sm flex items-center justify-between gap-2 ${
                  clicavel ? "active:bg-neutral-50 cursor-pointer" : ""
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {t.tipo === "COMPRA"
                      ? "Compra fiado"
                      : "Pagamento recebido"}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {formatarDataHora(t.createdAt)}
                  </p>
                  {t.tipo === "COMPRA" && t.itens && (
                    <p className="text-xs text-neutral-400 truncate mt-0.5">
                      {t.itens.map((i) => i.descricao).join(", ")}
                    </p>
                  )}
                </div>

                <span
                  className={`font-semibold text-sm shrink-0 ${t.tipo === "COMPRA" ? "text-red-600" : "text-emerald-600"}`}
                >
                  {t.tipo === "COMPRA" ? "+" : "-"}{" "}
                  {formatarMoeda(Number(t.valorTotal))}
                </span>
              </div>
            );
          })}
        </div>
      </main>

      <ModalPagamento
        aberto={modalPagamentoAberto}
        saldoDevedor={saldo}
        onFechar={() => setModalPagamentoAberto(false)}
        onConfirmar={handleConfirmarPagamento}
      />
    </div>
  );
}
