"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, TrendingUp, TrendingDown, Wallet, Receipt, WifiOff } from "lucide-react";

import { buscarResumoFinanceiro, type ResumoFinanceiro } from "@/lib/api";
import { formatarMoeda } from "@/lib/formatters";
import { mensagemErro } from "@/lib/utils";

type Preset = "hoje" | "semana" | "mes";

/** Calcula o intervalo de datas de cada preset, sempre no fuso do próprio navegador. */
function calcularPeriodo(preset: Preset): { inicio: Date; fim: Date } {
  const agora = new Date();
  const fim = new Date(agora);
  fim.setHours(23, 59, 59, 999);

  let inicio = new Date(agora);
  inicio.setHours(0, 0, 0, 0);

  if (preset === "semana") {
    inicio.setDate(inicio.getDate() - 6); // hoje + 6 dias anteriores = últimos 7 dias
  }
  if (preset === "mes") {
    inicio = new Date(agora.getFullYear(), agora.getMonth(), 1, 0, 0, 0, 0);
  }

  return { inicio, fim };
}

const LABEL_PRESET: Record<Preset, string> = { hoje: "Hoje", semana: "7 dias", mes: "Este mês" };

export default function RelatoriosPage() {
  const router = useRouter();

  const [preset, setPreset] = useState<Preset>("hoje");
  const [resumo, setResumo] = useState<ResumoFinanceiro | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;

    async function carregar() {
      setCarregando(true);
      setErro(null);
      try {
        const { inicio, fim } = calcularPeriodo(preset);
        const dados = await buscarResumoFinanceiro(inicio, fim);
        if (!cancelado) setResumo(dados);
      } catch (err) {
        if (!cancelado) setErro(mensagemErro(err));
      } finally {
        if (!cancelado) setCarregando(false);
      }
    }
    carregar();
    return () => {
      cancelado = true;
    };
  }, [preset]);

  return (
    <div className="flex flex-col min-h-dvh bg-neutral-50">
      <header className="sticky top-0 z-10 bg-white border-b px-4 py-3 flex items-center gap-3">
        <button onClick={() => router.push("/inicio")} className="p-1 -ml-1" aria-label="Voltar">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold">Fluxo de caixa</h1>
      </header>

      {/* Seletor de período */}
      <div className="px-4 pt-3 pb-1 flex gap-2">
        {(Object.keys(LABEL_PRESET) as Preset[]).map((p) => (
          <button
            key={p}
            onClick={() => setPreset(p)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
              preset === p ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600"
            }`}
          >
            {LABEL_PRESET[p]}
          </button>
        ))}
      </div>

      <main className="flex-1 overflow-y-auto px-4 py-3 space-y-4 pb-8">
        {carregando && <p className="text-sm text-neutral-400 text-center py-14">Calculando...</p>}

        {!carregando && erro && (
          <div className="flex flex-col items-center gap-3 py-14 text-center px-6">
            <WifiOff className="w-8 h-8 text-neutral-300" />
            <p className="text-sm font-medium text-neutral-700">Não foi possível carregar o resumo</p>
            <p className="text-xs text-neutral-400">{erro}</p>
          </div>
        )}

        {!carregando && !erro && resumo && (
          <>
            {/* Cards principais */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-2xl p-4 shadow-sm">
                <div className="flex items-center gap-1.5 text-neutral-500 text-xs mb-1">
                  <TrendingUp className="w-3.5 h-3.5" /> Vendido
                </div>
                <p className="text-xl font-bold">{formatarMoeda(resumo.totalVendido)}</p>
                <p className="text-xs text-neutral-400 mt-0.5">
                  {resumo.numeroVendas} {resumo.numeroVendas === 1 ? "venda" : "vendas"}
                </p>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm">
                <div className="flex items-center gap-1.5 text-neutral-500 text-xs mb-1">
                  <TrendingDown className="w-3.5 h-3.5" /> Recebido
                </div>
                <p className="text-xl font-bold text-emerald-600">{formatarMoeda(resumo.totalRecebido)}</p>
                <p className="text-xs text-neutral-400 mt-0.5">em pagamentos</p>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm">
                <div className="flex items-center gap-1.5 text-neutral-500 text-xs mb-1">
                  <Wallet className="w-3.5 h-3.5" /> Em aberto
                </div>
                <p className="text-xl font-bold text-red-600">{formatarMoeda(resumo.saldoTotalEmAberto)}</p>
                <p className="text-xs text-neutral-400 mt-0.5">de todos os clientes</p>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm">
                <div className="flex items-center gap-1.5 text-neutral-500 text-xs mb-1">
                  <Receipt className="w-3.5 h-3.5" /> Ticket médio
                </div>
                <p className="text-xl font-bold">{formatarMoeda(resumo.ticketMedio)}</p>
                <p className="text-xs text-neutral-400 mt-0.5">por venda</p>
              </div>
            </div>

            {/* Produtos mais vendidos */}
            <section>
              <h2 className="text-sm font-semibold text-neutral-700 mb-2">Produtos mais vendidos</h2>
              {resumo.produtosMaisVendidos.length === 0 ? (
                <p className="text-sm text-neutral-400 py-4 text-center bg-white rounded-xl">
                  Nenhuma venda neste período ainda.
                </p>
              ) : (
                <div className="bg-white rounded-xl divide-y">
                  {resumo.produtosMaisVendidos.map((p, i) => (
                    <div key={p.descricao} className="flex items-center justify-between px-4 py-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xs text-neutral-300 font-bold w-4">{i + 1}º</span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{p.descricao}</p>
                          <p className="text-xs text-neutral-400">{p.quantidadeVendida}x vendido</p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold shrink-0">{formatarMoeda(p.totalVendido)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Maiores devedores */}
            <section>
              <h2 className="text-sm font-semibold text-neutral-700 mb-2">Quem mais deve agora</h2>
              {resumo.maioresDevedores.length === 0 ? (
                <p className="text-sm text-neutral-400 py-4 text-center bg-white rounded-xl">
                  Nenhum cliente com saldo em aberto. 🎉
                </p>
              ) : (
                <div className="bg-white rounded-xl divide-y">
                  {resumo.maioresDevedores.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => router.push(`/clientes/${c.id}`)}
                      className="w-full flex items-center justify-between px-4 py-2.5 active:bg-neutral-50 text-left"
                    >
                      <span className="text-sm font-medium truncate">{c.nome}</span>
                      <span className="text-sm font-semibold text-red-600 shrink-0">
                        {formatarMoeda(c.saldoDevedor)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
