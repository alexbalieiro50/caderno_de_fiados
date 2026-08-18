"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ModalItemAvulsoProps {
  aberto: boolean;
  onFechar: () => void;
  onAdicionar: (descricao: string, preco: number) => void;
}

/**
 * Para itens sem código de barras: "1kg de Feijão a granel - R$ 8,00".
 * Não gera Produto no catálogo — vira apenas uma linha da comanda,
 * com produtoId = null (ver ItemTransacao no schema).
 */
export function ModalItemAvulso({ aberto, onFechar, onAdicionar }: ModalItemAvulsoProps) {
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");

  const handleAdicionar = () => {
    const precoNumerico = parseFloat(preco.replace(",", "."));
    if (!descricao.trim() || isNaN(precoNumerico) || precoNumerico <= 0) return;

    onAdicionar(descricao.trim(), precoNumerico);
    setDescricao("");
    setPreco("");
  };

  return (
    <Dialog open={aberto} onOpenChange={(open) => !open && onFechar()}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle>Item sem código de barras</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="descricao-item">Descrição</Label>
            <Input
              id="descricao-item"
              autoFocus
              placeholder="Ex: 1kg de Feijão a granel"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="preco-item">Valor total (R$)</Label>
            <Input
              id="preco-item"
              inputMode="decimal"
              placeholder="0,00"
              value={preco}
              onChange={(e) => setPreco(e.target.value)}
            />
          </div>
        </div>

        <Button
          size="lg"
          className="w-full h-14 text-base font-semibold rounded-xl"
          disabled={!descricao.trim() || !preco}
          onClick={handleAdicionar}
        >
          Adicionar à comanda
        </Button>
      </DialogContent>
    </Dialog>
  );
}
