"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ScanLine, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BarcodeScanner } from "@/components/scanner/BarcodeScanner";
import { criarProduto } from "@/lib/api";
import { toast } from "@/components/ui/use-toast";
import { mensagemErro } from "@/lib/utils";

export default function NovoProdutoPage() {
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [codigoBarras, setCodigoBarras] = useState("");
  const [estoque, setEstoque] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [scannerAberto, setScannerAberto] = useState(false);

  const handleSalvar = async () => {
    const precoNumerico = parseFloat(preco.replace(",", "."));
    if (!nome.trim() || isNaN(precoNumerico) || precoNumerico <= 0) return;

    setSalvando(true);
    try {
      await criarProduto({
        nome: nome.trim(),
        preco: precoNumerico,
        codigoBarras: codigoBarras.trim() || undefined,
        estoque: estoque ? parseInt(estoque, 10) : undefined,
      });
      toast({ title: "Produto cadastrado" });
      router.push("/produtos");
    } catch (err) {
      toast({ title: "Erro ao cadastrar produto", description: mensagemErro(err), variant: "destructive" });
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="flex flex-col min-h-dvh bg-neutral-50">
      <header className="sticky top-0 z-10 bg-white border-b px-4 py-3 flex items-center gap-3">
        <button onClick={() => router.push("/produtos")} className="p-1 -ml-1" aria-label="Voltar">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold">Novo produto</h1>
      </header>

      <main className="flex-1 px-4 py-4 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="nome">Nome do produto *</Label>
          <Input
            id="nome"
            autoFocus
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: Arroz 5kg, Feijão a granel..."
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="preco">Preço (R$) *</Label>
          <Input id="preco" inputMode="decimal" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="0,00" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="estoque">Quantidade em estoque</Label>
          <Input
            id="estoque"
            inputMode="numeric"
            value={estoque}
            onChange={(e) => setEstoque(e.target.value.replace(/\D/g, ""))}
            placeholder="Deixe em branco se não for controlar"
          />
          <p className="text-xs text-neutral-400">
            A cada venda desse produto, essa quantidade desconta automaticamente.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="codigoBarras">Código de barras</Label>
          <div className="flex gap-2">
            <Input
              id="codigoBarras"
              value={codigoBarras}
              onChange={(e) => setCodigoBarras(e.target.value)}
              placeholder="Opcional — ou escaneie"
              className="flex-1"
            />
            <Button type="button" variant="outline" className="shrink-0 px-3" onClick={() => setScannerAberto(true)}>
              <ScanLine className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-xs text-neutral-400">
            Se você preencher, esse código passa a ser reconhecido automaticamente no scanner da tela de venda.
          </p>
        </div>
      </main>

      <footer className="sticky bottom-0 bg-white border-t px-4 py-3 safe-area-bottom">
        <Button
          size="lg"
          className="w-full h-14 text-base font-semibold rounded-xl"
          disabled={!nome.trim() || !preco || salvando}
          onClick={handleSalvar}
        >
          {salvando ? "Salvando..." : "Salvar produto"}
        </Button>
      </footer>

      {/* Modal simples com o scanner, só pra capturar o código e devolver pro campo de texto */}
      {scannerAberto && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-4 w-full max-w-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-sm">Aponte para o código de barras</p>
              <button onClick={() => setScannerAberto(false)} aria-label="Fechar scanner">
                <X className="w-4 h-4 text-neutral-400" />
              </button>
            </div>
            <BarcodeScanner
              onDetected={(codigo) => {
                setCodigoBarras(codigo);
                setScannerAberto(false);
                if (navigator.vibrate) navigator.vibrate(80);
              }}
              onError={(msg) => toast({ title: "Câmera indisponível", description: msg, variant: "destructive" })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
