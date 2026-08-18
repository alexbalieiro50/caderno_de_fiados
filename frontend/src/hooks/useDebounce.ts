import { useEffect, useState } from "react";

/**
 * Atrasa a propagação de um valor que muda rápido (ex: cada tecla digitada),
 * evitando disparar uma request a cada caractere na busca de clientes.
 */
export function useDebounce<T>(valor: T, atrasoMs = 300): T {
  const [valorAtrasado, setValorAtrasado] = useState(valor);

  useEffect(() => {
    const timeout = setTimeout(() => setValorAtrasado(valor), atrasoMs);
    return () => clearTimeout(timeout);
  }, [valor, atrasoMs]);

  return valorAtrasado;
}
