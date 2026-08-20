"use client";

/**
 * Tela de Venda Fiado
 * ---------------------------------------------------------------
 * Fluxo: cliente já vem selecionado pela rota (/clientes/:id/venda)
 *   1. Comerciante escaneia produtos com a câmera
 *   2. Se existir no catálogo -> adiciona direto na comanda
 *   3. Se não existir -> abre ModalCadastroRapido
 *   4. Comerciante também pode adicionar item avulso (sem cód. de barras)
 *   5. Confirma -> grava a transação (tipo COMPRA) no backend
 * ---------------------------------------------------------------
 */

import { useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  Trash2,
  Plus,
  Minus,
  ScanLine,
  PackagePlus,
  ArrowLeft,
} from "lucide-react";

import { BarcodeScanner } from "@/components/scanner/BarcodeScanner";
import { ModalCadastroRapido } from "@/components/scanner/ModalCadastroRapido";
import { ModalItemAvulso } from "@/components/transacoes/ModalItemAvulso";
import { Button } from "@/components/ui/button";
import { useComandaStore } from "@/stores/useComandaStore";
import {
  buscarProdutoPorCodigoBarras,
  criarProduto,
  criarTransacaoCompra,
  buscarClientePorId,
  buscarPerfil,
} from "@/lib/api";
import { formatarMoeda } from "@/lib/formatters";
import { toast } from "@/components/ui/use-toast";
import { mensagemErro } from "@/lib/utils";

export default function VendaFiadoPage() {
  const { id: clienteId } = useParams<{ id: string }>();
  const router = useRouter();

  const {
    clienteNome,
    itens,
    selecionarCliente,
    adicionarItem,
    removerItem,
    alterarQuantidade,
    limparComanda,
    total,
  } = useComandaStore();

  const [scannerPausado, setScannerPausado] = useState(false);
  const [codigoNaoEncontrado, setCodigoNaoEncontrado] = useState<string | null>(
    null,
  );
  const [modalItemAvulsoAberto, setModalItemAvulsoAberto] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [nomeLoja, setNomeLoja] = useState("Minha loja");
  // Destaca visualmente o item que acabou de entrar na comanda (além do toast) —
  // o comerciante costuma olhar pra lista, não pro cantinho onde o toast aparece.
  const [itemRecemAdicionado, setItemRecemAdicionado] = useState<string | null>(
    null,
  );

  // Carrega o cliente de verdade (nome real, não mais um placeholder) e o nome da loja,
  // que vai ser usado no cabeçalho do comprovante gerado ao final da venda
  useEffect(() => {
    async function carregar() {
      try {
        const [cliente, perfil] = await Promise.all([
          buscarClientePorId(clienteId),
          buscarPerfil(),
        ]);
        selecionarCliente(clienteId, cliente.nome);
        setNomeLoja(perfil.nomeLoja);
      } catch (err) {
        toast({
          title: "Erro ao carregar cliente",
          description: mensagemErro(err),
          variant: "destructive",
        });
      }
    }
    carregar();
    return () => limparComanda();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clienteId]);

  /** Chamado toda vez que a câmera lê um código de barras */
  const handleCodigoDetectado = useCallback(
    async (codigo: string) => {
      setScannerPausado(true); // evita leituras concorrentes enquanto resolve
      try {
        const produto = await buscarProdutoPorCodigoBarras(codigo);

        if (produto) {
          const idTemp = adicionarItem({
            produtoId: produto.id,
            descricao: produto.nome,
            quantidade: 1,
            precoUnitario: Number(produto.preco),
          });
          destacarItem(idTemp);
          toast({ title: "Adicionado", description: produto.nome });
        } else {
          // produto não existe no catálogo -> abre cadastro rápido
          setCodigoNaoEncontrado(codigo);
        }
      } catch (err) {
        toast({
          title: "Erro ao buscar produto",
          description: mensagemErro(err),
          variant: "destructive",
        });
      } finally {
        setScannerPausado(false);
      }
    },
    [adicionarItem],
  );

  /** Pisca uma borda no item por 1.2s — feedback visual além do toast, que é fácil de não notar */
  const destacarItem = (idTemp: string) => {
    setItemRecemAdicionado(idTemp);
    setTimeout(
      () =>
        setItemRecemAdicionado((atual) => (atual === idTemp ? null : atual)),
      1200,
    );
  };

  const handleSalvarProdutoNovo = async (dados: {
    nome: string;
    preco: number;
    codigoBarras: string;
  }) => {
    try {
      const produtoCriado = await criarProduto(dados);
      const idTemp = adicionarItem({
        produtoId: produtoCriado.id,
        descricao: produtoCriado.nome,
        quantidade: 1,
        precoUnitario: dados.preco,
      });
      destacarItem(idTemp);
      setCodigoNaoEncontrado(null);
    } catch (err) {
      toast({
        title: "Erro ao cadastrar produto",
        description: mensagemErro(err),
        variant: "destructive",
      });
      // Repropaga para o ModalCadastroRapido saber que falhou e manter o modal aberto
      // (senão ele acha que deu certo, limpa os campos e fecha sozinho)
      throw err;
    }
  };

  const handleConfirmarVenda = async () => {
    if (itens.length === 0) return;
    setConfirmando(true);
    try {
      await criarTransacaoCompra({
        clienteId,
        itens: itens.map((i) => ({
          produtoId: i.produtoId,
          descricao: i.descricao,
          quantidade: i.quantidade,
          precoUnitario: i.precoUnitario,
        })),
      });

      // O comprovante NÃO baixa mais automaticamente — fica disponível sob demanda
      // na tela de detalhe da compra (clicando na transação no histórico do cliente).
      toast({ title: "Fiado lançado com sucesso!" });
      limparComanda();
      router.push(`/clientes/${clienteId}`); // volta pro extrato do cliente
    } catch (err) {
      toast({
        title: "Erro ao lançar fiado",
        description: mensagemErro(err),
        variant: "destructive",
      });
    } finally {
      setConfirmando(false);
    }
  };

  const handleCancelar = () => {
    if (itens.length > 0) {
      const confirmado = window.confirm(
        "Você tem itens escaneados nesta comanda. Se sair agora, eles serão perdidos. Cancelar mesmo assim?",
      );
      if (!confirmado) return;
    }
    limparComanda();
    router.push(`/clientes/${clienteId}`);
  };

  return (
    <div className="flex flex-col min-h-dvh bg-neutral-50">
      {/* Cabeçalho fixo com o cliente selecionado */}
      <header className="sticky top-0 z-10 bg-white border-b px-4 py-3 flex items-center gap-3">
        <button
          onClick={handleCancelar}
          className="p-1 -ml-1 shrink-0"
          aria-label="Cancelar venda e voltar"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Lançando fiado para</p>
          <h1 className="text-lg font-bold truncate">{clienteNome}</h1>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-40">
        {/* Scanner de câmera */}
        <section>
          <div className="flex items-center gap-2 mb-2 text-sm font-medium text-neutral-700">
            <ScanLine className="w-4 h-4" />
            Aponte para o código de barras
          </div>
          <BarcodeScanner
            onDetected={handleCodigoDetectado}
            paused={scannerPausado}
            onError={(msg) =>
              toast({
                title: "Câmera indisponível",
                description: msg,
                variant: "destructive",
              })
            }
          />
        </section>

        {/* Botão para item sem código de barras (ex: granel) */}
        <Button
          variant="outline"
          className="w-full h-12 rounded-xl border-dashed"
          onClick={() => setModalItemAvulsoAberto(true)}
        >
          <PackagePlus className="w-4 h-4 mr-2" />
          Adicionar item sem código de barras
        </Button>

        {/* Lista de itens da comanda atual */}
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-neutral-700">
            Itens ({itens.length})
          </h2>

          {itens.length === 0 && (
            <p className="text-sm text-neutral-400 text-center py-8">
              Nenhum item escaneado ainda.
            </p>
          )}

          {itens.map((item) => (
            <div
              key={item.idTemp}
              className={`flex items-center justify-between rounded-xl px-3 py-2.5 shadow-sm transition-colors duration-500 ${
                itemRecemAdicionado === item.idTemp
                  ? "bg-emerald-50 ring-2 ring-emerald-400"
                  : "bg-white ring-2 ring-transparent"
              }`}
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{item.descricao}</p>
                <p className="text-xs text-neutral-500">
                  {formatarMoeda(item.precoUnitario)} un.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  className="w-7 h-7 flex items-center justify-center rounded-full bg-neutral-100 active:scale-90 transition"
                  onClick={() =>
                    alterarQuantidade(item.idTemp, item.quantidade - 1)
                  }
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-6 text-center text-sm font-medium">
                  {item.quantidade}
                </span>
                <button
                  className="w-7 h-7 flex items-center justify-center rounded-full bg-neutral-100 active:scale-90 transition"
                  onClick={() =>
                    alterarQuantidade(item.idTemp, item.quantidade + 1)
                  }
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>

                <button
                  className="w-7 h-7 flex items-center justify-center rounded-full text-red-500 active:scale-90 transition ml-1"
                  onClick={() => removerItem(item.idTemp)}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </section>
      </main>

      {/* Barra inferior fixa — total + confirmar (usabilidade com uma mão) */}
      <footer className="fixed bottom-0 inset-x-0 bg-white border-t px-4 py-3 space-y-2 safe-area-bottom">
        <div className="flex items-center justify-between text-lg font-bold">
          <span>Total</span>
          <span>{formatarMoeda(total())}</span>
        </div>
        <Button
          size="lg"
          className="w-full h-14 text-base font-semibold rounded-xl"
          disabled={itens.length === 0 || confirmando}
          onClick={handleConfirmarVenda}
        >
          {confirmando ? "Lançando..." : "Confirmar fiado"}
        </Button>
      </footer>

      {/* Modal de cadastro rápido quando código não é reconhecido */}
      {codigoNaoEncontrado && (
        <ModalCadastroRapido
          aberto={!!codigoNaoEncontrado}
          codigoBarras={codigoNaoEncontrado}
          onFechar={() => setCodigoNaoEncontrado(null)}
          onSalvar={handleSalvarProdutoNovo}
        />
      )}

      <ModalItemAvulso
  aberto={modalItemAvulsoAberto}
  onFechar={() => setModalItemAvulsoAberto(false)}
  onAdicionar={(descricao, preco = 0) => {
    const idTemp = adicionarItem({
      produtoId: null,      // null pois é um item avulso
      descricao: descricao, // a string que veio do modal
      quantidade: 1,
      precoUnitario: preco,
    });
    destacarItem(idTemp);
    setModalItemAvulsoAberto(false);
  }}
/>
    </div>
  );
}
