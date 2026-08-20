"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  buscarClientePorId,
  atualizarCliente,
  removerCliente,
} from "@/lib/api";
import { toast } from "@/components/ui/use-toast";
import { mensagemErro } from "@/lib/utils";
import {
  formatarTelefoneInput,
  apenasDigitos,
  telefoneValido,
} from "@/lib/formatters";

export default function EditarClientePage() {
  const { id: clienteId } = useParams<{ id: string }>();
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [apelido, setApelido] = useState("");
  const [telefone, setTelefone] = useState("");
  const [observacao, setObservacao] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [removendo, setRemovendo] = useState(false);

  useEffect(() => {
    async function carregar() {
      try {
        const cliente = await buscarClientePorId(clienteId);
        setNome(cliente.nome);
        setApelido(cliente.apelido ?? "");
        setTelefone(
          cliente.telefone ? formatarTelefoneInput(cliente.telefone) : "",
        );
        setObservacao(cliente.observacao ?? "");
      } catch (err) {
        toast({
          title: "Erro ao carregar cliente",
          description: mensagemErro(err),
          variant: "destructive",
        });
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [clienteId]);

  const handleSalvar = async () => {
    if (!nome.trim()) return;
    if (telefone && !telefoneValido(telefone)) {
      toast({
        title: "Telefone inválido",
        description: "Digite um número com DDD (10 ou 11 dígitos).",
      });
      return;
    }
    setSalvando(true);
    try {
      await atualizarCliente(clienteId, {
        nome: nome.trim(),
        apelido: apelido.trim() || undefined,
        telefone: telefone ? apenasDigitos(telefone) : undefined,
        observacao: observacao.trim() || undefined,
      });
      toast({ title: "Dados atualizados" });
      router.push(`/clientes/${clienteId}`);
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
    // Soft delete no backend — o histórico do cliente é preservado,
    // só some da listagem ativa. Por isso a confirmação é mais simples
    // que um "apagar para sempre".
    const confirmado = window.confirm(
      "Remover este cliente da lista? O histórico de fiado dele fica guardado, mas ele não aparecerá mais nas buscas.",
    );
    if (!confirmado) return;

    setRemovendo(true);
    try {
      await removerCliente(clienteId);
      toast({ title: "Cliente removido" });
      router.push("/clientes");
    } catch (err) {
      toast({
        title: "Erro ao remover cliente",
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
          onClick={() => router.push(`/clientes/${clienteId}`)}
          className="p-1 -ml-1"
          aria-label="Voltar"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold">Editar cliente</h1>
      </header>

      <main className="flex-1 px-4 py-4 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="nome">Nome *</Label>
          <Input
            id="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="apelido">Apelido</Label>
          <Input
            id="apelido"
            value={apelido}
            onChange={(e) => setApelido(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="telefone">WhatsApp</Label>
          <Input
            id="telefone"
            inputMode="tel"
            value={telefone}
            onChange={(e) => setTelefone(formatarTelefoneInput(e.target.value))}
            placeholder="(11) 91234-5678"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="observacao">Observação</Label>
          <Input
            id="observacao"
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
          />
        </div>

        <button
          onClick={handleRemover}
          disabled={removendo}
          className="flex items-center gap-2 text-sm text-red-600 pt-2"
        >
          <Trash2 className="w-4 h-4" />
          {removendo ? "Removendo..." : "Remover cliente"}
        </button>
      </main>

      <footer className="sticky bottom-0 bg-white border-t px-4 py-3 safe-area-bottom">
        <Button
          size="lg"
          className="w-full h-14 text-base font-semibold rounded-xl"
          disabled={!nome.trim() || salvando}
          onClick={handleSalvar}
        >
          {salvando ? "Salvando..." : "Salvar alterações"}
        </Button>
      </footer>
    </div>
  );
}
