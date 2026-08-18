"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * A rota "/" não tem UI própria — só decide para onde mandar o usuário:
 * já logado -> lista de clientes; sem token -> tela de login.
 */
export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    router.replace(token ? "/inicio" : "/login");
  }, [router]);

  return null;
}
