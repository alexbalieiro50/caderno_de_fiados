"use client";

/**
 * Detalhe de UMA compra específica — exatamente pra situação que o comerciante
 * descreveu: "no fim do mês, o cliente pede a comanda pra conferir o que comprou".
 * Mostra os itens, quantidade e valor de cada um, com opção de gerar o PDF
 * dessa venda específica (sob demanda, não mais automático).
 */

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, FileDown, ScanLine } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  buscarTransacaoPorId,
  buscarClientePorId,
  buscarPerfil,
  type TransacaoView,
} from "@/lib/api";
import { formatarDataHora, formatarMoeda } from "@/lib/formatters";
import { gerarComprovanteVenda } from "@/lib/pdf";
import { toast } from "@/components/ui/use-toast";
import { mensagemErro } from "@/lib/utils";

export default function DetalheCompraPage() {
  const { id: clienteId, transacaoId } = useParams<{
    id: string;
    transacaoId: string;
  }>();
  const router = useRouter();

  const [transacao, setTransacao] = useState<TransacaoView | null>(null);
  const [nomeCliente, setNomeCliente] = useState("Cliente");
  const [nomeLoja, setNomeLoja] = useState("Minha loja");
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      try {
        const [dadosTransacao, cliente, perfil] = await Promise.all([
          buscarTransacaoPorId(transacaoId),
          buscarClientePorId(clienteId),
          buscarPerfil(),
        ]);
        setTransacao(dadosTransacao);
        setNomeCliente(cliente.nome);
        setNomeLoja(perfil.nomeLoja);
      } catch (err) {
        toast({
          title: "Erro ao carregar a compra",
          description: mensagemErro(err),
          variant: "destructive",
        });
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [clienteId, transacaoId]);

  const handleGerarPDF = () => {
    if (!transacao?.itens) return;
    gerarComprovanteVenda({
      nomeLoja,
      nomeCliente,
      dataHora: new Date(transacao.createdAt),
      itens: transacao.itens.map((i) => ({
        descricao: i.descricao,
        quantidade: Number(i.quantidade),
        precoUnitario: Number(i.precoUnitario),
      })),
    });
  };

  if (carregando) {
    return (
      <div className="flex items-center justify-center min-h-dvh text-sm text-neutral-400">
        Carregando...
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-dvh bg-neutral-50">
      <header className="sticky top-0 z-10 bg-white border-b px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => router.push(`/clientes/${clienteId}`)}
          className="p-1 -ml-1"
          aria-label="Voltar para o cliente"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-lg font-bold truncate">Detalhe da compra</h1>
          {transacao && (
            <p className="text-xs text-neutral-500">
              {formatarDataHora(transacao.createdAt)}
            </p>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
        <p className="text-sm font-medium text-neutral-700">{nomeCliente}</p>

        {transacao?.itens && transacao.itens.length > 0 ? (
          <div className="bg-white rounded-xl divide-y">
            {transacao.itens.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">
                    {item.descricao}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {item.quantidade}x{" "}
                    {formatarMoeda(Number(item.precoUnitario))}
                  </p>
                </div>
                <span className="font-semibold text-sm shrink-0">
                  {formatarMoeda(
                    Number(item.quantidade) * Number(item.precoUnitario),
                  )}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-400 text-center py-8">
            Essa compra não tem itens detalhados.
          </p>
        )}

        <div className="bg-neutral-900 text-white rounded-xl px-4 py-3 flex items-center justify-between mt-3">
          <span className="text-sm font-medium">Total desta compra</span>
          <span className="text-lg font-bold">
            {formatarMoeda(Number(transacao?.valorTotal ?? 0))}
          </span>
        </div>
      </main>

      {/* Sobre "adicionar mais produtos": propositalmente NÃO fiz isso aqui.
          Editar uma venda já confirmada mistura o registro histórico com uma venda nova,
          o que complica conferência ("o que mudou depois que eu já paguei por isso?") e
          bagunça o desconto de estoque já aplicado. O caminho mais limpo é lançar uma
          NOVA compra — cada comanda continua sendo um registro fechado e conferível. */}
      <footer className="sticky bottom-0 bg-white border-t px-4 py-3 space-y-2 safe-area-bottom">
        <Button
          variant="outline"
          className="w-full h-12 rounded-xl text-sm"
          onClick={handleGerarPDF}
        >
          <FileDown className="w-4 h-4 mr-2" />
          Gerar comprovante (PDF)
        </Button>
        <Button
          variant="ghost"
          className="w-full h-11 rounded-xl text-sm text-neutral-500"
          onClick={() => router.push(`/clientes/${clienteId}/venda`)}
        >
          <ScanLine className="w-4 h-4 mr-2" />
          Lançar uma nova compra
        </Button>
      </footer>
    </div>
  );
}
