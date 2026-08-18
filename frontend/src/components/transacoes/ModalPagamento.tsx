"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatarMoeda } from "@/lib/formatters";

type FormaPagamento = "DINHEIRO" | "PIX" | "CARTAO" | "OUTRO";

interface ModalPagamentoProps {
  aberto: boolean;
  saldoDevedor: number;
  onFechar: () => void;
  onConfirmar: (valor: number, forma: FormaPagamento) => Promise<void>;
}

const OPCOES_FORMA: { valor: FormaPagamento; label: string }[] = [
  { valor: "DINHEIRO", label: "Dinheiro" },
  { valor: "PIX", label: "PIX" },
  { valor: "CARTAO", label: "Cartão" },
  { valor: "OUTRO", label: "Outro" },
];

export function ModalPagamento({ aberto, saldoDevedor, onFechar, onConfirmar }: ModalPagamentoProps) {
  const [valor, setValor] = useState("");
  const [forma, setForma] = useState<FormaPagamento>("PIX");
  const [enviando, setEnviando] = useState(false);

  const valorNumerico = parseFloat(valor.replace(",", "."));
  const valido = !isNaN(valorNumerico) && valorNumerico > 0;

  const handleConfirmar = async () => {
    if (!valido) return;
    setEnviando(true);
    try {
      await onConfirmar(valorNumerico, forma);
      setValor("");
      onFechar();
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Dialog open={aberto} onOpenChange={(open) => !open && onFechar()}>
      <DialogContent className="max-w-sm rounded-2xl">
        <DialogHeader>
          <DialogTitle>Registrar pagamento</DialogTitle>
          <p className="text-xs text-muted-foreground">
            Saldo devedor atual: <strong>{formatarMoeda(saldoDevedor)}</strong>
          </p>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="valor-pagamento">Valor recebido (R$)</Label>
            <div className="flex gap-2">
              <Input
                id="valor-pagamento"
                autoFocus
                inputMode="decimal"
                placeholder="0,00"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
              />
              {/* Atalho para quitação total — o gesto mais comum no balcão */}
              <Button type="button" variant="secondary" onClick={() => setValor(String(saldoDevedor))}>
                Quitar tudo
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Forma de pagamento</Label>
            <div className="grid grid-cols-4 gap-2">
              {OPCOES_FORMA.map((opcao) => (
                <button
                  key={opcao.valor}
                  type="button"
                  onClick={() => setForma(opcao.valor)}
                  className={`h-11 rounded-lg text-xs font-medium border transition ${
                    forma === opcao.valor
                      ? "bg-neutral-900 text-white border-neutral-900"
                      : "bg-white text-neutral-600 border-neutral-200"
                  }`}
                >
                  {opcao.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Button
          size="lg"
          className="w-full h-14 text-base font-semibold rounded-xl"
          disabled={!valido || enviando}
          onClick={handleConfirmar}
        >
          {enviando ? "Registrando..." : "Confirmar pagamento"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
