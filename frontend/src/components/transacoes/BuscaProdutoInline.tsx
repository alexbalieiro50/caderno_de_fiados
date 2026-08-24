"use client";

import { useEffect, useState } from "react";
import { Search, Plus, Minus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { listarProdutos, type Produto } from "@/lib/api";
import { useDebounce } from "@/hooks/useDebounce";
import { formatarMoeda } from "@/lib/formatters";

interface ItemParaAdicionar {
  produtoId: string;
  descricao: string;
  quantidade: number;
  precoUnitario: number;
}

interface BuscaProdutoInlineProps {
  onAdicionar: (item: ItemParaAdicionar) => void;
}

/**
 * Busca produtos do catálogo direto na tela (sem precisar abrir modal nem
 * escanear código de barras) — é o caminho principal enquanto o scanner
 * não estiver 100% confiável, e continua útil depois como atalho rápido.
 */
export function BuscaProdutoInline({ onAdicionar }: BuscaProdutoInlineProps) {
  const [termo, setTermo] = useState("");
  const [resultados, setResultados] = useState<Produto[]>([]);
  const [produtoSelecionado, setProdutoSelecionado] = useState<Produto | null>(
    null,
  );
  const [quantidade, setQuantidade] = useState(1);

  const termoDebounced = useDebounce(termo, 250);

  useEffect(() => {
    if (produtoSelecionado) return; // já escolheu um -> não busca de novo até limpar
    if (termoDebounced.trim().length < 2) {
      setResultados([]);
      return;
    }
    let cancelado = false;
    listarProdutos(termoDebounced)
      .then((r) => !cancelado && setResultados(r.slice(0, 6)))
      .catch(() => !cancelado && setResultados([]));
    return () => {
      cancelado = true;
    };
  }, [termoDebounced, produtoSelecionado]);

  const handleAdicionar = () => {
    if (!produtoSelecionado) return;
    onAdicionar({
      produtoId: produtoSelecionado.id ?? "", // converte null em string vazia
      descricao: produtoSelecionado.nome,
      quantidade,
      precoUnitario: Number(produtoSelecionado.preco),
    });
    // Reseta pra próxima busca, mas mantém o foco no fluxo (comerciante costuma
    // adicionar vários produtos seguidos na mesma comanda)
    setTermo("");
    setProdutoSelecionado(null);
    setQuantidade(1);
    setResultados([]);
  };

  return (
    <div className="bg-white rounded-2xl p-3 shadow-sm">
      {!produtoSelecionado ? (
        <>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <Input
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              placeholder="Buscar produto no catálogo..."
              className="pl-9"
            />
          </div>

          {resultados.length > 0 && (
            <div className="mt-2 divide-y">
              {resultados.map((produto) => (
                <button
                  key={produto.id}
                  onClick={() => setProdutoSelecionado(produto)}
                  className="w-full flex items-center justify-between py-2.5 text-left active:bg-neutral-50"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {produto.nome}
                    </p>
                    <p
                      className={`text-xs ${produto.estoque <= 0 ? "text-red-500" : "text-neutral-400"}`}
                    >
                      {produto.estoque <= 0
                        ? "sem estoque"
                        : `${produto.estoque} em estoque`}
                    </p>
                  </div>
                  <span className="text-sm font-semibold shrink-0 ml-2">
                    {formatarMoeda(Number(produto.preco))}
                  </span>
                </button>
              ))}
            </div>
          )}

          {termoDebounced.trim().length >= 2 && resultados.length === 0 && (
            <p className="text-xs text-neutral-400 text-center py-3">
              Nenhum produto encontrado no catálogo.
            </p>
          )}
        </>
      ) : (
        // Produto escolhido -> mostra seletor de quantidade em vez da busca
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {produtoSelecionado.nome}
              </p>
              <p className="text-xs text-neutral-400">
                {formatarMoeda(Number(produtoSelecionado.preco))} un.
              </p>
            </div>
            <button
              onClick={() => setProdutoSelecionado(null)}
              className="text-xs text-neutral-400 underline shrink-0 ml-2"
            >
              trocar
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-neutral-100 rounded-lg px-2 py-1.5">
              <button
                onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-white active:scale-90 transition"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-medium">
                {quantidade}
              </span>
              <button
                onClick={() => setQuantidade((q) => q + 1)}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-white active:scale-90 transition"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <Button className="flex-1 h-10" onClick={handleAdicionar}>
              Adicionar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
