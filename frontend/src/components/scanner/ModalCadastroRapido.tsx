"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ModalCadastroRapidoProps {
  aberto: boolean;
  codigoBarras: string;
  onFechar: () => void;
  /** Salva o produto no backend e retorna o produto criado */
  onSalvar: (dados: { nome: string; preco: number; codigoBarras: string }) => Promise<void>;
}

/**
 * Modal ultrarrápido: aparece quando o scanner lê um código de barras
 * que não existe no catálogo. O comerciante digita só Nome e Preço
 * e o produto já entra direto na comanda atual.
 */
export function ModalCadastroRapido({ aberto, codigoBarras, onFechar, onSalvar }: ModalCadastroRapidoProps) {
  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [salvando, setSalvando] = useState(false);

  const handleSalvar = async () => {
    const precoNumerico = parseFloat(preco.replace(",", "."));
    if (!nome.trim() || isNaN(precoNumerico) || precoNumerico <= 0) return;

    setSalvando(true);
    try {
      await onSalvar({ nome: nome.trim(), preco: precoNumerico, codigoBarras });
      setNome("");
      setPreco("");
      onFechar();
    } catch {
      // O erro já foi exibido via toast por quem chamou (onSalvar) — aqui só
      // evitamos que a exceção suba como "unhandled promise rejection" no
      // console. O modal permanece aberto de propósito, pro comerciante tentar de novo.
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Dialog open={aberto} onOpenChange={(open) => !open && onFechar()}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle>Produto novo</DialogTitle>
          <p className="text-xs text-muted-foreground">
            Código: <span className="font-mono">{codigoBarras}</span>
          </p>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="nome-produto">Nome do produto</Label>
            <Input
              id="nome-produto"
              autoFocus
              placeholder="Ex: Bolacha Cream Cracker"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="preco-produto">Preço (R$)</Label>
            <Input
              id="preco-produto"
              inputMode="decimal"
              placeholder="0,00"
              value={preco}
              onChange={(e) => setPreco(e.target.value)}
            />
          </div>
        </div>

        {/* Botão grande, alcançável com o polegar — usabilidade uma mão */}
        <Button
          size="lg"
          className="w-full h-14 text-base font-semibold rounded-xl"
          disabled={salvando || !nome.trim() || !preco}
          onClick={handleSalvar}
        >
          {salvando ? "Salvando..." : "Salvar e adicionar à comanda"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
