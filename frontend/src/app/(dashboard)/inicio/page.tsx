"use client";

/**
 * Tela inicial de verdade, que aparece depois do login — antes disso o app
 * pulava direto pra lista de clientes, sem dar nenhuma visão geral do negócio.
 * Mostra o resumo do dia e quem está devendo, com atalhos pro resto do app.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, Search, Plus, TrendingUp, Calendar, Users } from "lucide-react";

import { buscarResumoFinanceiro, buscarPerfil, type ResumoFinanceiro, type PerfilComerciante } from "@/lib/api";
import { formatarMoeda } from "@/lib/formatters";
import { mensagemErro } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";

export default function InicioPage() {
  const router = useRouter();

  const [resumo, setResumo] = useState<ResumoFinanceiro | null>(null);
  const [perfil, setPerfil] = useState<PerfilComerciante | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => {
    async function carregar() {
      try {
        const hoje = new Date();
        const inicioHoje = new Date(hoje);
        inicioHoje.setHours(0, 0, 0, 0);

        const [dadosResumo, dadosPerfil] = await Promise.all([
          buscarResumoFinanceiro(inicioHoje, hoje),
          buscarPerfil(),
        ]);
        setResumo(dadosResumo);
        setPerfil(dadosPerfil);
      } catch (err) {
        toast({ title: "Erro ao carregar seu resumo", description: mensagemErro(err), variant: "destructive" });
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  const primeiroNome = perfil?.nomeLoja?.split(" ")[0] ?? "";

  return (
    <div className="flex flex-col min-h-dvh bg-neutral-50">
      <header className="sticky top-0 z-10 bg-white border-b px-4 py-3 flex items-center justify-between">
        <button onClick={() => setMenuAberto(true)} className="p-1 -ml-1" aria-label="Abrir menu">
          <Menu className="w-5 h-5" />
        </button>
        <p className="font-bold text-neutral-900">{perfil?.nomeLoja ?? "Minha loja"}</p>
        <button
          onClick={() => router.push("/configuracoes")}
          className="w-8 h-8 rounded-full bg-neutral-900 text-white text-xs font-semibold flex items-center justify-center"
          aria-label="Configurações"
        >
          {(perfil?.nomeLoja ?? "L").slice(0, 1).toUpperCase()}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
        <div>
          <p className="text-sm text-neutral-500">Visão geral</p>
          <h1 className="text-2xl font-bold">Olá{primeiroNome ? `, ${primeiroNome}` : ""}!</h1>
        </div>

        {carregando ? (
          <p className="text-sm text-neutral-400 text-center py-10">Carregando...</p>
        ) : (
          <>
            {/* Card de destaque: recebido hoje */}
            <div className="bg-neutral-900 text-white rounded-2xl p-5">
              <div className="flex items-center gap-2 text-white/70 text-sm">
                <Calendar className="w-4 h-4" />
                Recebido hoje
              </div>
              <p className="text-3xl font-bold mt-1">{formatarMoeda(resumo?.totalRecebido ?? 0)}</p>
              <p className="text-white/60 text-xs mt-2">em pagamentos de fiado</p>
            </div>

            {/* Cards secundários */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => router.push("/clientes")}
                className="bg-white rounded-2xl p-4 shadow-sm text-left active:bg-neutral-50"
              >
                <Users className="w-4 h-4 text-neutral-400 mb-2" />
                <p className="text-xs text-neutral-500">A receber</p>
                <p className="text-xl font-bold text-red-600">{formatarMoeda(resumo?.saldoTotalEmAberto ?? 0)}</p>
              </button>
              <button
                onClick={() => router.push("/relatorios")}
                className="bg-white rounded-2xl p-4 shadow-sm text-left active:bg-neutral-50"
              >
                <TrendingUp className="w-4 h-4 text-neutral-400 mb-2" />
                <p className="text-xs text-neutral-500">Vendido hoje</p>
                <p className="text-xl font-bold">{formatarMoeda(resumo?.totalVendido ?? 0)}</p>
                <p className="text-[11px] text-neutral-400 mt-0.5">{resumo?.numeroVendas ?? 0} vendas</p>
              </button>
            </div>

            {/* Clientes em atraso (maiores devedores) */}
            <section>
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-neutral-800">Quem mais deve agora</h2>
                <button onClick={() => router.push("/relatorios")} className="text-xs text-neutral-500 underline">
                  Ver tudo
                </button>
              </div>

              {resumo && resumo.maioresDevedores.length > 0 ? (
                <div className="space-y-2">
                  {resumo.maioresDevedores.slice(0, 5).map((cliente) => (
                    <button
                      key={cliente.id}
                      onClick={() => router.push(`/clientes/${cliente.id}`)}
                      className="w-full flex items-center justify-between bg-white rounded-xl px-4 py-3 shadow-sm active:bg-neutral-50 text-left"
                    >
                      <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-xs font-semibold text-neutral-600 shrink-0 mr-3">
                        {cliente.nome.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="flex-1 font-medium truncate">{cliente.nome}</span>
                      <span className="font-semibold text-red-600 text-sm shrink-0">
                        {formatarMoeda(cliente.saldoDevedor)}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-neutral-400 text-center py-8 bg-white rounded-xl">
                  Nenhum cliente com saldo em aberto. 🎉
                </p>
              )}
            </section>
          </>
        )}
      </main>

      {/* Barra inferior fixa: busca de cliente + atalho de novo cliente, alcançável com o polegar */}
      <footer className="sticky bottom-0 bg-white border-t px-4 py-3 flex items-center gap-2 safe-area-bottom">
        <button
          onClick={() => router.push("/clientes")}
          className="flex-1 h-12 rounded-xl bg-neutral-100 flex items-center gap-2 px-3 text-sm text-neutral-500"
        >
          <Search className="w-4 h-4" />
          Buscar cliente...
        </button>
        <button
          onClick={() => router.push("/clientes/novo")}
          className="w-12 h-12 rounded-xl bg-neutral-900 text-white flex items-center justify-center shrink-0"
          aria-label="Novo cliente"
        >
          <Plus className="w-5 h-5" />
        </button>
      </footer>

      {/* Menu lateral simples com o resto das telas */}
      {menuAberto && (
        <div className="fixed inset-0 z-50 flex">
          <div className="bg-white w-64 h-full p-4 flex flex-col gap-1 shadow-lg">
            <p className="text-xs text-neutral-400 px-2 mb-2">MENU</p>
            {[
              { label: "Clientes", rota: "/clientes" },
              { label: "Produtos", rota: "/produtos" },
              { label: "Fluxo de caixa", rota: "/relatorios" },
              { label: "Configurações", rota: "/configuracoes" },
            ].map((item) => (
              <button
                key={item.rota}
                onClick={() => {
                  setMenuAberto(false);
                  router.push(item.rota);
                }}
                className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-700 active:bg-neutral-100"
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setMenuAberto(false)} />
        </div>
      )}
    </div>
  );
}
