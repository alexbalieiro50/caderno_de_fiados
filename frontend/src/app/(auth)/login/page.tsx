"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export default function LoginPage() {
  const router = useRouter();
  const [modo, setModo] = useState<"login" | "cadastro">("login");

  const [nomeLoja, setNomeLoja] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [carregando, setCarregando] = useState(false);

  const senhasConferem = modo === "login" || senha === confirmarSenha;

  const handleSubmit = async () => {
    if (modo === "cadastro" && senha !== confirmarSenha) {
      toast({ title: "As senhas não são iguais", variant: "destructive" });
      return;
    }

    setCarregando(true);
    try {
      const rota = modo === "login" ? "/auth/login" : "/auth/registrar";
      const body =
        modo === "login" ? { email, senha } : { nomeLoja, email, senha };

      const res = await fetch(`${API_URL}${rota}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const erro = await res.json().catch(() => null);
        throw new Error(erro?.message ?? "Não foi possível entrar.");
      }

      const { token } = await res.json();
      localStorage.setItem("token", token);
      router.replace("/inicio");
    } catch (err) {
      toast({
        title: modo === "login" ? "Erro ao entrar" : "Erro ao cadastrar",
        description: err instanceof Error ? err.message : undefined,
        variant: "destructive",
      });
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="flex flex-col justify-center min-h-dvh bg-neutral-50 px-6">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold">Fiado Digital</h1>
        <p className="text-sm text-neutral-500 mt-1">
          {modo === "login"
            ? "Entre para continuar"
            : "Crie a conta da sua loja"}
        </p>
      </div>

      <div className="space-y-4">
        {modo === "cadastro" && (
          <div className="space-y-1.5">
            <Label htmlFor="nomeLoja">Nome da loja</Label>
            <Input
              id="nomeLoja"
              value={nomeLoja}
              onChange={(e) => setNomeLoja(e.target.value)}
              placeholder="Ex: Mercearia do Zé"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="senha">Senha</Label>
          <Input
            id="senha"
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="••••••"
          />
          {modo === "cadastro" && (
            <p className="text-xs text-neutral-400">
              Mínimo 8 caracteres, com letra e número.
            </p>
          )}
        </div>

        {modo === "cadastro" && (
          <div className="space-y-1.5">
            <Label htmlFor="confirmarSenha">Confirmar senha</Label>
            <Input
              id="confirmarSenha"
              type="password"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              placeholder="••••••"
            />
            {confirmarSenha.length > 0 && !senhasConferem && (
              <p className="text-xs text-red-600">As senhas não são iguais.</p>
            )}
          </div>
        )}
      </div>

      <Button
        size="lg"
        className="w-full h-14 text-base font-semibold rounded-xl mt-6"
        disabled={
          carregando ||
          !email ||
          !senha ||
          !senhasConferem ||
          (modo === "cadastro" && (!nomeLoja || !confirmarSenha))
        }
        onClick={handleSubmit}
      >
        {carregando
          ? "Aguarde..."
          : modo === "login"
            ? "Entrar"
            : "Criar conta"}
      </Button>

      <button
        onClick={() => {
          setModo(modo === "login" ? "cadastro" : "login");
          setConfirmarSenha("");
        }}
        className="text-sm text-neutral-500 mt-4 text-center"
      >
        {modo === "login"
          ? "Ainda não tem conta? Cadastre sua loja"
          : "Já tem conta? Entrar"}
      </button>
    </div>
  );
}
