"use client";

/**
 * Catálogo de produtos do comerciante. É aqui que ele cadastra produtos
 * SEM precisar escanear (ex: granel, ou pra já deixar o preço pronto antes
 * de a mercadoria chegar na loja). O cadastro "no susto" continua existindo
 * também, disparado pelo ModalCadastroRapido durante o scanner.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, X, WifiOff, ArrowLeft, Barcode } from "lucide-react";

import { listarProdutos, type Produto } from "@/lib/api";
import { useDebounce } from "@/hooks/useDebounce";
import { mensagemErro } from "@/lib/utils";
import { formatarMoeda } from "@/lib/formatters";

export default function ListaProdutosPage() {
  const router = useRouter();

  const [termo, setTermo] = useState("");
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  const termoDebounced = useDebounce(termo, 250);

  useEffect(() => {
    let cancelado = false;

    async function buscar() {
      setCarregando(true);
      setErro(null);
      try {
        const resultado = await listarProdutos(termoDebounced || undefined);
        if (!cancelado) setProdutos(resultado);
      } catch (err) {
        if (!cancelado) setErro(mensagemErro(err));
      } finally {
        if (!cancelado) setCarregando(false);
      }
    }

    buscar();
    return () => {
      cancelado = true;
    };
  }, [termoDebounced, tentativa]);

  return (
    <div className="flex flex-col min-h-dvh bg-neutral-50">
      <header className="sticky top-0 z-10 bg-white border-b px-4 pt-4 pb-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => router.push("/inicio")} className="p-1 -ml-1" aria-label="Voltar">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold">Produtos</h1>
          </div>
          <button
            onClick={() => router.push("/produtos/novo")}
            className="w-9 h-9 rounded-full bg-neutral-900 text-white flex items-center justify-center active:scale-95 transition"
            aria-label="Novo produto"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            placeholder="Buscar produto..."
            className="w-full h-11 pl-9 pr-9 rounded-xl bg-neutral-100 text-sm outline-none focus:ring-2 focus:ring-neutral-900/10"
          />
          {termo && (
            <button
              onClick={() => setTermo("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
              aria-label="Limpar busca"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {carregando && <p className="text-sm text-neutral-400 text-center py-10">Buscando...</p>}

        {!carregando && erro && (
          <div className="flex flex-col items-center gap-3 py-14 text-center px-6">
            <WifiOff className="w-8 h-8 text-neutral-300" />
            <div>
              <p className="text-sm font-medium text-neutral-700">Não foi possível carregar os produtos</p>
              <p className="text-xs text-neutral-400 mt-1">{erro}</p>
            </div>
            <button
              onClick={() => setTentativa((t) => t + 1)}
              className="text-sm font-medium text-neutral-900 underline underline-offset-2"
            >
              Tentar de novo
            </button>
          </div>
        )}

        {!carregando && !erro && produtos.length === 0 && (
          <div className="text-center py-14 px-6">
            <p className="text-sm text-neutral-400">
              {termo ? "Nenhum produto encontrado." : "Nenhum produto cadastrado ainda."}
            </p>
            {!termo && (
              <p className="text-xs text-neutral-400 mt-1">
                Produtos também são cadastrados automaticamente ao escanear um código novo durante uma venda.
              </p>
            )}
          </div>
        )}

        {!carregando &&
          !erro &&
          produtos.map((produto) => (
            <button
              key={produto.id}
              onClick={() => router.push(`/produtos/${produto.id}`)}
              className="w-full flex items-center justify-between bg-white rounded-xl px-4 py-3 shadow-sm active:bg-neutral-50 transition text-left"
            >
              <div className="min-w-0">
                <p className="font-medium truncate">{produto.nome}</p>
                {produto.codigoBarras ? (
                  <p className="text-xs text-neutral-400 flex items-center gap-1 mt-0.5">
                    <Barcode className="w-3 h-3" /> {produto.codigoBarras}
                  </p>
                ) : (
                  <p className="text-xs text-neutral-400 mt-0.5">Sem código de barras</p>
                )}
              </div>
              <div className="flex flex-col items-end gap-0.5 shrink-0">
                <span className="font-semibold text-sm">{formatarMoeda(Number(produto.preco))}</span>
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full ${
                    produto.estoque <= 0
                      ? "bg-red-50 text-red-500"
                      : produto.estoque <= 5
                        ? "bg-amber-50 text-amber-600"
                        : "text-neutral-400"
                  }`}
                >
                  {produto.estoque <= 0 ? "sem estoque" : `${produto.estoque} em estoque`}
                </span>
              </div>
            </button>
          ))}
      </main>
    </div>
  );
}
