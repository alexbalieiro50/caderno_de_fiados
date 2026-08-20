"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Trash2, ScanLine, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BarcodeScanner } from "@/components/scanner/BarcodeScanner";
import {
  buscarProdutoPorId,
  atualizarProduto,
  removerProduto,
} from "@/lib/api";
import { toast } from "@/components/ui/use-toast";
import { mensagemErro } from "@/lib/utils";

export default function EditarProdutoPage() {
  const { id: produtoId } = useParams<{ id: string }>();
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [codigoBarras, setCodigoBarras] = useState("");
  const [estoque, setEstoque] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [removendo, setRemovendo] = useState(false);
  const [scannerAberto, setScannerAberto] = useState(false);

  useEffect(() => {
    async function carregar() {
      try {
        const produto = await buscarProdutoPorId(produtoId);
        setNome(produto.nome);
        setPreco(String(produto.preco).replace(".", ","));
        setCodigoBarras(produto.codigoBarras ?? "");
        setEstoque(String(produto.estoque ?? 0));
      } catch (err) {
        toast({
          title: "Erro ao carregar produto",
          description: mensagemErro(err),
          variant: "destructive",
        });
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [produtoId]);

  const handleSalvar = async () => {
    const precoNumerico = parseFloat(preco.replace(",", "."));
    if (!nome.trim() || isNaN(precoNumerico) || precoNumerico <= 0) return;

    // Antes: campo vazio virava "undefined" -> backend interpretava como "não mexer no
    // estoque". Isso é ambíguo (o comerciante pode ter esvaziado o campo querendo
    // mesmo zerar). Agora sempre manda um número explícito, nunca fica em aberto.
    const estoqueNumerico = estoque === "" ? 0 : parseInt(estoque, 10);

    setSalvando(true);
    try {
      const atualizado = await atualizarProduto(produtoId, {
        nome: nome.trim(),
        preco: precoNumerico,
        codigoBarras: codigoBarras.trim() || undefined,
        estoque: estoqueNumerico,
      });
      // Reflete de volta o que o backend realmente salvou — se algo divergir
      // do que foi digitado, aparece na hora em vez de descobrir só depois.
      setEstoque(String(atualizado.estoque));
      toast({ title: "Produto atualizado" });
      router.push("/produtos");
    } catch (err) {
      toast({
        title: "Erro ao salvar alterações",
        description: mensagemErro(err),
        variant: "destructive",
      });
    } finally {
      setSalvando(false);
    }
  };

  const handleRemover = async () => {
    const confirmado = window.confirm(
      "Remover este produto do catálogo? Ele não vai mais aparecer nas buscas nem ser reconhecido pelo scanner, mas vendas antigas continuam no histórico normalmente.",
    );
    if (!confirmado) return;

    setRemovendo(true);
    try {
      await removerProduto(produtoId);
      toast({ title: "Produto removido" });
      router.push("/produtos");
    } catch (err) {
      toast({
        title: "Erro ao remover produto",
        description: mensagemErro(err),
        variant: "destructive",
      });
    } finally {
      setRemovendo(false);
    }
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
          onClick={() => router.push("/produtos")}
          className="p-1 -ml-1"
          aria-label="Voltar"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold">Editar produto</h1>
      </header>

      <main className="flex-1 px-4 py-4 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="nome">Nome do produto *</Label>
          <Input
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="preco">Preço (R$) *</Label>
          <Input
            id="preco"
            inputMode="decimal"
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="estoque">Quantidade em estoque</Label>
          <Input
            id="estoque"
            inputMode="numeric"
            value={estoque}
            onChange={(e) => setEstoque(e.target.value.replace(/\D/g, ""))}
          />
          <p className="text-xs text-neutral-400">
            Desconta automaticamente a cada venda deste produto.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="codigoBarras">Código de barras</Label>
          <div className="flex gap-2">
            <Input
              id="codigoBarras"
              value={codigoBarras}
              onChange={(e) => setCodigoBarras(e.target.value)}
              placeholder="Opcional"
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              className="shrink-0 px-3"
              onClick={() => setScannerAberto(true)}
            >
              <ScanLine className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <button
          onClick={handleRemover}
          disabled={removendo}
          className="flex items-center gap-2 text-sm text-red-600 pt-2"
        >
          <Trash2 className="w-4 h-4" />
          {removendo ? "Removendo..." : "Remover produto"}
        </button>
      </main>

      <footer className="sticky bottom-0 bg-white border-t px-4 py-3 safe-area-bottom">
        <Button
          size="lg"
          className="w-full h-14 text-base font-semibold rounded-xl"
          disabled={!nome.trim() || !preco || salvando}
          onClick={handleSalvar}
        >
          {salvando ? "Salvando..." : "Salvar alterações"}
        </Button>
      </footer>

      {scannerAberto && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-4 w-full max-w-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-sm">
                Aponte para o código de barras
              </p>
              <button
                onClick={() => setScannerAberto(false)}
                aria-label="Fechar scanner"
              >
                <X className="w-4 h-4 text-neutral-400" />
              </button>
            </div>
            <BarcodeScanner
              onDetected={(codigo) => {
                setCodigoBarras(codigo);
                setScannerAberto(false);
                if (navigator.vibrate) navigator.vibrate(80);
              }}
              onError={(msg) =>
                toast({
                  title: "Câmera indisponível",
                  description: msg,
                  variant: "destructive",
                })
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
