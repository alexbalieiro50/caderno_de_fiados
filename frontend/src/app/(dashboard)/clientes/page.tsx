"use client";

/**
 * Tela inicial do app: listagem de clientes com busca em tempo real
 * (fuzzy, via pg_trgm no backend) e saldo devedor em destaque.
 * É a partir daqui que o comerciante "encontra o cliente em segundos".
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, UserPlus, X, WifiOff, ArrowLeft } from "lucide-react";

import { ClienteCard } from "@/components/clientes/ClienteCard";
import { listarClientes, type ClienteComSaldo } from "@/lib/api";
import { useDebounce } from "@/hooks/useDebounce";
import { mensagemErro } from "@/lib/utils";

export default function ListaClientesPage() {
  const router = useRouter();

  const [termo, setTermo] = useState("");
  const [clientes, setClientes] = useState<ClienteComSaldo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  const termoDebounced = useDebounce(termo, 250);

  useEffect(() => {
    let cancelado = false;

    async function buscar() {
      setCarregando(true);
      setErro(null);
      try {
        const resultado = await listarClientes(termoDebounced || undefined);
        if (!cancelado) setClientes(resultado);
      } catch (err) {
        // Erro de verdade (ex: backend fora do ar) é diferente de "loja sem clientes ainda" —
        // sem isso, a tela mostraria "nenhum cliente cadastrado" mesmo com a API caída.
        if (!cancelado) setErro(mensagemErro(err));
      } finally {
        if (!cancelado) setCarregando(false);
      }
    }

    buscar();
    return () => {
      cancelado = true; // evita "race condition" se o usuário continuar digitando
    };
  }, [termoDebounced, tentativa]);

  const totalDevedor = clientes.reduce((soma, c) => soma + Math.max(c.saldoDevedor, 0), 0);

  return (
    <div className="flex flex-col min-h-dvh bg-neutral-50">
      <header className="sticky top-0 z-10 bg-white border-b px-4 pt-4 pb-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => router.push("/inicio")} className="p-1 -ml-1" aria-label="Voltar para o início">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold">Clientes</h1>
          </div>
          <button
            onClick={() => router.push("/clientes/novo")}
            className="w-9 h-9 rounded-full bg-neutral-900 text-white flex items-center justify-center active:scale-95 transition"
            aria-label="Novo cliente"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        </div>

        {/* Busca em tempo real */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            placeholder="Buscar por nome ou apelido..."
            className="w-full h-11 pl-9 pr-9 rounded-xl bg-neutral-100 text-sm outline-none focus:ring-2 focus:ring-neutral-900/10"
          />
          {termo && (
            <button
              onClick={() => setTermo("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
              aria-label="Limpar busca"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {totalDevedor > 0 && !termo && (
          <p className="text-xs text-neutral-500">
            Total a receber:{" "}
            <span className="font-semibold text-red-600">
              {totalDevedor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </span>
          </p>
        )}
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {carregando && <p className="text-sm text-neutral-400 text-center py-10">Buscando...</p>}

        {!carregando && erro && (
          <div className="flex flex-col items-center gap-3 py-14 text-center px-6">
            <WifiOff className="w-8 h-8 text-neutral-300" />
            <div>
              <p className="text-sm font-medium text-neutral-700">Não foi possível carregar os clientes</p>
              <p className="text-xs text-neutral-400 mt-1">{erro}</p>
            </div>
            <button
              onClick={() => setTentativa((t) => t + 1)}
              className="text-sm font-medium text-neutral-900 underline underline-offset-2"
            >
              Tentar de novo
            </button>
          </div>
        )}

        {!carregando && !erro && clientes.length === 0 && (
          <p className="text-sm text-neutral-400 text-center py-10">
            {termo ? "Nenhum cliente encontrado." : "Nenhum cliente cadastrado ainda."}
          </p>
        )}

        {!carregando && !erro && clientes.map((cliente) => <ClienteCard key={cliente.id} cliente={cliente} />)}
      </main>
    </div>
  );
}
