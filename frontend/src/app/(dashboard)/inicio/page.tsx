"use client";

/**
 * Tela inicial de verdade, que aparece depois do login — antes disso o app
 * pulava direto pra lista de clientes, sem dar nenhuma visão geral do negócio.
 * Mostra o resumo do dia, quem está devendo e os clientes cadastrados,
 * com atalhos pro resto do app.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, Plus, TrendingUp, Calendar, Users } from "lucide-react";

import {
  buscarResumoFinanceiro,
  buscarPerfil,
  listarClientes,
  type ResumoFinanceiro,
  type PerfilComerciante,
  type ClienteComSaldo,
} from "@/lib/api";
import { formatarMoeda } from "@/lib/formatters";
import { mensagemErro } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";

export default function InicioPage() {
  const router = useRouter();

  const [resumo, setResumo] = useState<ResumoFinanceiro | null>(null);
  const [perfil, setPerfil] = useState<PerfilComerciante | null>(null);
  const [clientesRecentes, setClientesRecentes] = useState<ClienteComSaldo[]>(
    [],
  );
  const [carregando, setCarregando] = useState(true);
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => {
    async function carregar() {
      try {
        const hoje = new Date();
        const inicioHoje = new Date(hoje);
        inicioHoje.setHours(0, 0, 0, 0);

        const [dadosResumo, dadosPerfil, dadosClientes] = await Promise.all([
          buscarResumoFinanceiro(inicioHoje, hoje),
          buscarPerfil(),
          listarClientes(),
        ]);
        setResumo(dadosResumo);
        setPerfil(dadosPerfil);
        setClientesRecentes(dadosClientes.slice(0, 5));
      } catch (err) {
        toast({
          title: "Erro ao carregar seu resumo",
          description: mensagemErro(err),
          variant: "destructive",
        });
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
        <button
          onClick={() => setMenuAberto(true)}
          className="p-1 -ml-1"
          aria-label="Abrir menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <p className="font-bold text-neutral-900">
          {perfil?.nomeLoja ?? "Minha loja"}
        </p>
        <button
          onClick={() => router.push("/configuracoes")}
          className="w-8 h-8 rounded-full bg-neutral-900 text-white text-xs font-semibold flex items-center justify-center"
          aria-label="Configurações"
        >
          {(perfil?.nomeLoja ?? "L").slice(0, 1).toUpperCase()}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-5 space-y-5 pb-24">
        <div>
          <p className="text-sm text-neutral-500">Visão geral</p>
          <h1 className="text-2xl font-bold">
            Olá{primeiroNome ? `, ${primeiroNome}` : ""}!
          </h1>
        </div>

        {carregando ? (
          <p className="text-sm text-neutral-400 text-center py-10">
            Carregando...
          </p>
        ) : (
          <>
            {/* Card de destaque: recebido hoje */}
            <div className="bg-neutral-900 text-white rounded-2xl p-5">
              <div className="flex items-center gap-2 text-white/70 text-sm">
                <Calendar className="w-4 h-4" />
                Recebido hoje
              </div>
              <p className="text-3xl font-bold mt-1">
                {formatarMoeda(resumo?.totalRecebido ?? 0)}
              </p>
              <p className="text-white/60 text-xs mt-2">
                em pagamentos de fiado
              </p>
            </div>

            {/* Cards secundários */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                onClick={() => router.push("/clientes")}
                className="bg-white rounded-2xl p-3.5 shadow-sm text-left active:bg-neutral-50"
              >
                <Users className="w-4 h-4 text-neutral-400 mb-2" />
                <p className="text-[11px] text-neutral-500">A receber</p>
                <p className="text-base font-bold text-red-600 leading-tight">
                  {formatarMoeda(resumo?.saldoTotalEmAberto ?? 0)}
                </p>
              </button>
              <button
                onClick={() => router.push("/relatorios")}
                className="bg-white rounded-2xl p-3.5 shadow-sm text-left active:bg-neutral-50"
              >
                <TrendingUp className="w-4 h-4 text-neutral-400 mb-2" />
                <p className="text-[11px] text-neutral-500">Vendido hoje</p>
                <p className="text-base font-bold leading-tight">
                  {formatarMoeda(resumo?.totalVendido ?? 0)}
                </p>
              </button>
              <button
                onClick={() => router.push("/clientes")}
                className="bg-white rounded-2xl p-3.5 shadow-sm text-left active:bg-neutral-50"
              >
                <Users className="w-4 h-4 text-neutral-400 mb-2" />
                <p className="text-[11px] text-neutral-500">Clientes</p>
                <p className="text-base font-bold leading-tight">
                  {resumo?.totalClientesAtivos ?? 0}
                </p>
              </button>
            </div>

            {/* Clientes em atraso (maiores devedores) */}
            <section>
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-neutral-800">
                  Quem mais deve agora
                </h2>
                <button
                  onClick={() => router.push("/relatorios")}
                  className="text-xs text-neutral-500 underline"
                >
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
                      <span className="flex-1 font-medium truncate">
                        {cliente.nome}
                      </span>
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

            {/* Clientes cadastrados recentemente */}
            <section>
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-neutral-800">Clientes</h2>
                <button
                  onClick={() => router.push("/clientes")}
                  className="text-xs text-neutral-500 underline"
                >
                  Ver todos
                </button>
              </div>

              {clientesRecentes.length > 0 ? (
                <div className="space-y-2">
                  {clientesRecentes.map((cliente) => (
                    <button
                      key={cliente.id}
                      onClick={() => router.push(`/clientes/${cliente.id}`)}
                      className="w-full flex items-center justify-between bg-white rounded-xl px-4 py-3 shadow-sm active:bg-neutral-50 text-left"
                    >
                      <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-xs font-semibold text-neutral-600 shrink-0 mr-3">
                        {cliente.nome.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="flex-1 font-medium truncate">
                        {cliente.nome}
                      </span>
                      <span
                        className={`text-xs font-semibold shrink-0 ${cliente.saldoDevedor > 0 ? "text-red-600" : "text-emerald-600"}`}
                      >
                        {cliente.saldoDevedor > 0
                          ? formatarMoeda(cliente.saldoDevedor)
                          : "Em dia"}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-neutral-400 text-center py-8 bg-white rounded-xl">
                  Nenhum cliente cadastrado ainda.
                </p>
              )}
            </section>
          </>
        )}
      </main>

      {/* Atalho de novo cliente, flutuante — alcançável com o polegar */}
      <button
        onClick={() => router.push("/clientes/novo")}
        className="fixed bottom-5 right-5 w-14 h-14 rounded-full bg-neutral-900 text-white flex items-center justify-center shadow-lg active:scale-95 transition"
        aria-label="Novo cliente"
      >
        <Plus className="w-6 h-6" />
      </button>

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
          <div
            className="flex-1 bg-black/40"
            onClick={() => setMenuAberto(false)}
          />
        </div>
      )}
    </div>
  );
}
