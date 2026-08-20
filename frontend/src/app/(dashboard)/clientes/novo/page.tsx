"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { criarCliente } from "@/lib/api";
import { toast } from "@/components/ui/use-toast";
import { mensagemErro } from "@/lib/utils";
import {
  formatarTelefoneInput,
  apenasDigitos,
  telefoneValido,
} from "@/lib/formatters";

export default function NovoClientePage() {
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [apelido, setApelido] = useState("");
  const [telefone, setTelefone] = useState("");
  const [observacao, setObservacao] = useState("");
  const [salvando, setSalvando] = useState(false);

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
      const cliente = await criarCliente({
        nome: nome.trim(),
        apelido: apelido.trim() || undefined,
        telefone: telefone ? apenasDigitos(telefone) : undefined,
        observacao: observacao.trim() || undefined,
      });
      toast({ title: "Cliente cadastrado" });
      // Já leva direto para a tela de venda — fluxo comum é "cadastrar e já fiar"
      router.push(`/clientes/${cliente.id}`);
    } catch (err) {
      toast({
        title: "Erro ao cadastrar cliente",
        description: mensagemErro(err),
        variant: "destructive",
      });
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="flex flex-col min-h-dvh bg-neutral-50">
      <header className="sticky top-0 z-10 bg-white border-b px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => router.push("/clientes")}
          className="p-1 -ml-1"
          aria-label="Voltar"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold">Novo cliente</h1>
      </header>

      <main className="flex-1 px-4 py-4 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="nome">Nome *</Label>
          <Input
            id="nome"
            autoFocus
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome completo"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="apelido">Apelido</Label>
          <Input
            id="apelido"
            value={apelido}
            onChange={(e) => setApelido(e.target.value)}
            placeholder='Ex: "Seu Zé da padaria"'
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
            placeholder="Opcional"
          />
        </div>
      </main>

      <footer className="sticky bottom-0 bg-white border-t px-4 py-3 safe-area-bottom">
        <Button
          size="lg"
          className="w-full h-14 text-base font-semibold rounded-xl"
          disabled={!nome.trim() || salvando}
          onClick={handleSalvar}
        >
          {salvando ? "Salvando..." : "Salvar cliente"}
        </Button>
      </footer>
    </div>
  );
}
