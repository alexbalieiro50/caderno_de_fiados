import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Extrai uma mensagem legível de um erro capturado em catch, com fallback seguro. */
export function mensagemErro(err: unknown, fallback = "Algo deu errado. Tente novamente."): string {
  return err instanceof Error ? err.message : fallback;
}
