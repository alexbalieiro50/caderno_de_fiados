"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Layout compartilhado por todas as telas internas (clientes, venda, extrato).
 * Faz a guarda de autenticação client-side: sem token -> redireciona para /login.
 *
 * (O botão de "Sair" mora na tela de Configurações — colocá-lo fixo aqui, por cima
 * de todas as telas, sobrepunha outros botões de cabeçalho, como o "+" de novo cliente.)
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }
    setVerificando(false);
  }, [router]);

  // Evita "flash" de tela protegida antes de confirmar o token
  if (verificando) return null;

  return <>{children}</>;
}
