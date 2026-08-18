import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatarMoeda } from "@/lib/formatters";
import type { ClienteComSaldo } from "@/lib/api";

export function ClienteCard({ cliente }: { cliente: ClienteComSaldo }) {
  const devendo = cliente.saldoDevedor > 0;

  return (
    <Link
      href={`/clientes/${cliente.id}`}
      className="flex items-center justify-between bg-white rounded-xl px-4 py-3 shadow-sm active:bg-neutral-50 transition"
    >
      <div className="min-w-0">
        <p className="font-medium truncate">{cliente.nome}</p>
        {cliente.apelido && <p className="text-xs text-neutral-400 truncate">"{cliente.apelido}"</p>}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Saldo em destaque — é a informação mais importante da listagem */}
        <span
          className={`text-sm font-semibold px-2.5 py-1 rounded-full ${
            devendo ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
          }`}
        >
          {devendo ? formatarMoeda(cliente.saldoDevedor) : "Em dia"}
        </span>
        <ChevronRight className="w-4 h-4 text-neutral-300" />
      </div>
    </Link>
  );
}
