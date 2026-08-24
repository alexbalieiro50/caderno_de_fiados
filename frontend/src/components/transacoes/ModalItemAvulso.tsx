"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { listarProdutos, type Produto } from "@/lib/api";
import { useDebounce } from "@/hooks/useDebounce";
import { formatarMoeda } from "@/lib/formatters";

interface ItemParaAdicionar {
  produtoId: string | null;
  descricao: string;
  quantidade: number;
  precoUnitario: number;
}

interface ModalItemAvulsoProps {
  aberto: boolean;
  onFechar: () => void;
  onAdicionar: (item: ItemParaAdicionar) => void;
}

/**
 * Item sem escanear código de barras. Dois jeitos de usar:
 *  1. Digita o nome e o sistema sugere produtos já cadastrados no catálogo
 *     (autocomplete) — ao escolher, preço e produtoId vêm preenchidos, e o
 *     estoque desse produto é baixado normalmente, igual uma venda escaneada.
 *  2. Digita um nome que não existe no catálogo -> vira item avulso puro
 *     (produtoId nulo), pra coisas de granel que não valem a pena cadastrar.
 */
export function ModalItemAvulso({
  aberto,
  onFechar,
  onAdicionar,
}: ModalItemAvulsoProps) {
  const [descricao, setDescricao] = useState("");
  const [produtoId, setProdutoId] = useState<string | null>(null);
  const [precoUnitario, setPrecoUnitario] = useState("");
  const [quantidade, setQuantidade] = useState("1");
  const [sugestoes, setSugestoes] = useState<Produto[]>([]);

  const termoDebounced = useDebounce(descricao, 250);

  // Busca sugestões no catálogo enquanto o comerciante digita — só enquanto
  // ele ainda não escolheu um produto específico da lista.
  useEffect(() => {
    if (produtoId) return;
    if (termoDebounced.trim().length < 2) {
      setSugestoes([]);
      return;
    }
    let cancelado = false;
    listarProdutos(termoDebounced)
      .then((resultado) => {
        if (!cancelado) setSugestoes(resultado.slice(0, 5));
      })
      .catch(() => {
        if (!cancelado) setSugestoes([]);
      });
    return () => {
      cancelado = true;
    };
  }, [termoDebounced, produtoId]);

  const selecionarSugestao = (produto: Produto) => {
    setDescricao(produto.nome);
    setProdutoId(produto.id);
    setPrecoUnitario(String(produto.preco).replace(".", ","));
    setSugestoes([]);
  };

  const handleDescricaoChange = (valor: string) => {
    setDescricao(valor);
    setProdutoId(null);
  };

  const precoNumerico = parseFloat(precoUnitario.replace(",", "."));
  const quantidadeNumerica = parseFloat(quantidade.replace(",", ".")) || 0;
  const subtotal = (precoNumerico || 0) * quantidadeNumerica;
  const valido =
    descricao.trim().length > 0 &&
    !isNaN(precoNumerico) &&
    precoNumerico > 0 &&
    quantidadeNumerica > 0;

  const handleAdicionar = () => {
    if (!valido) return;
    onAdicionar({
      produtoId,
      descricao: descricao.trim(),
      quantidade: quantidadeNumerica,
      precoUnitario: precoNumerico,
    });
    setDescricao("");
    setProdutoId(null);
    setPrecoUnitario("");
    setQuantidade("1");
    setSugestoes([]);
  };

  return (
    <Dialog open={aberto} onOpenChange={(open) => !open && onFechar()}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle>Adicionar item</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5 relative">
            <Label htmlFor="descricao-item">Produto</Label>
            <Input
              id="descricao-item"
              autoFocus
              placeholder="Digite pra buscar no catálogo, ou algo novo"
              value={descricao}
              onChange={(e) => handleDescricaoChange(e.target.value)}
              autoComplete="off"
            />

            {sugestoes.length > 0 && (
              <div className="absolute z-10 top-full mt-1 left-0 right-0 bg-white border rounded-xl shadow-lg overflow-hidden">
                {sugestoes.map((produto) => (
                  <button
                    key={produto.id}
                    type="button"
                    onClick={() => selecionarSugestao(produto)}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm active:bg-neutral-50 text-left"
                  >
                    <span className="truncate">{produto.nome}</span>
                    <span className="text-neutral-400 shrink-0 ml-2">
                      {formatarMoeda(Number(produto.preco))}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {produtoId && (
              <p className="text-xs text-emerald-600">
                ✓ Produto do catálogo — desconta do estoque
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="quantidade-item">Quantidade</Label>
              <Input
                id="quantidade-item"
                inputMode="decimal"
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="preco-item">Preço unitário (R$)</Label>
              <Input
                id="preco-item"
                inputMode="decimal"
                placeholder="0,00"
                value={precoUnitario}
                onChange={(e) => setPrecoUnitario(e.target.value)}
              />
            </div>
          </div>

          {subtotal > 0 && (
            <p className="text-sm text-neutral-500 text-right">
              Subtotal:{" "}
              <span className="font-semibold text-neutral-900">
                {formatarMoeda(subtotal)}
              </span>
            </p>
          )}
        </div>

        <Button
          size="lg"
          className="w-full h-14 text-base font-semibold rounded-xl"
          disabled={!valido}
          onClick={handleAdicionar}
        >
          Adicionar à comanda
        </Button>
      </DialogContent>
    </Dialog>
  );
}
