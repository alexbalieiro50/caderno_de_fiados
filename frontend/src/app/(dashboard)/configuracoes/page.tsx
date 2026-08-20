"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buscarPerfil, atualizarPerfil } from "@/lib/api";
import { toast } from "@/components/ui/use-toast";
import { mensagemErro } from "@/lib/utils";
import {
  formatarTelefoneInput,
  apenasDigitos,
  telefoneValido,
} from "@/lib/formatters";

export default function ConfiguracoesPage() {
  const router = useRouter();

  const [nomeLoja, setNomeLoja] = useState("");
  const [telefone, setTelefone] = useState("");
  const [chavePix, setChavePix] = useState("");
  const [email, setEmail] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    async function carregar() {
      try {
        const perfil = await buscarPerfil();
        setNomeLoja(perfil.nomeLoja);
        setTelefone(
          perfil.telefone ? formatarTelefoneInput(perfil.telefone) : "",
        );
        setChavePix(perfil.chavePix ?? "");
        setEmail(perfil.email);
      } catch (err) {
        toast({
          title: "Erro ao carregar dados da loja",
          description: mensagemErro(err),
          variant: "destructive",
        });
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  const handleSalvar = async () => {
    if (!nomeLoja.trim()) return;
    if (telefone && !telefoneValido(telefone)) {
      toast({
        title: "Telefone inválido",
        description: "Digite um número com DDD (10 ou 11 dígitos).",
      });
      return;
    }
    setSalvando(true);
    try {
      await atualizarPerfil({
        nomeLoja: nomeLoja.trim(),
        telefone: telefone ? apenasDigitos(telefone) : undefined,
        chavePix: chavePix.trim() || undefined,
      });
      toast({ title: "Dados da loja atualizados" });
    } catch (err) {
      toast({
        title: "Erro ao salvar",
        description: mensagemErro(err),
        variant: "destructive",
      });
    } finally {
      setSalvando(false);
    }
  };

  const handleSair = () => {
    localStorage.removeItem("token");
    router.replace("/login");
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
          onClick={() => router.push("/inicio")}
          className="p-1 -ml-1"
          aria-label="Voltar"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold">Dados da loja</h1>
      </header>

      <main className="flex-1 px-4 py-4 space-y-4">
        <p className="text-xs text-neutral-500 -mt-1">
          Esses dados aparecem no extrato em PDF e na mensagem de cobrança
          enviada pelo WhatsApp.
        </p>

        <div className="space-y-1.5">
          <Label htmlFor="email">E-mail de acesso</Label>
          <Input
            id="email"
            value={email}
            disabled
            className="bg-neutral-100 text-neutral-400"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="nomeLoja">Nome da loja *</Label>
          <Input
            id="nomeLoja"
            value={nomeLoja}
            onChange={(e) => setNomeLoja(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="telefone">Telefone da loja</Label>
          <Input
            id="telefone"
            inputMode="tel"
            value={telefone}
            onChange={(e) => setTelefone(formatarTelefoneInput(e.target.value))}
            placeholder="(11) 91234-5678"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="chavePix">Chave PIX</Label>
          <Input
            id="chavePix"
            value={chavePix}
            onChange={(e) => setChavePix(e.target.value)}
            placeholder="CPF, e-mail, telefone ou chave aleatória"
          />
          <p className="text-xs text-neutral-400">
            Enviada junto com a cobrança no WhatsApp, pra o cliente já conseguir
            pagar na hora.
          </p>
        </div>

        <button
          onClick={handleSair}
          className="flex items-center gap-2 text-sm text-neutral-500 pt-4 border-t mt-2"
        >
          <LogOut className="w-4 h-4" />
          Sair da conta
        </button>
      </main>

      <footer className="sticky bottom-0 bg-white border-t px-4 py-3 safe-area-bottom">
        <Button
          size="lg"
          className="w-full h-14 text-base font-semibold rounded-xl"
          disabled={!nomeLoja.trim() || salvando}
          onClick={handleSalvar}
        >
          {salvando ? "Salvando..." : "Salvar"}
        </Button>
      </footer>
    </div>
  );
}
