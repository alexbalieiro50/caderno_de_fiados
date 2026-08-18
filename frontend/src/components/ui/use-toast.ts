"use client";

import { useSyncExternalStore } from "react";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "destructive";
}

// Store global minimalista (fora do React) — evita precisar envolver o app
// inteiro num <ToastProvider>. O <Toaster /> no layout raiz assina esse store.
let toasts: ToastItem[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function toast(input: Omit<ToastItem, "id">) {
  const id = crypto.randomUUID();
  toasts = [...toasts, { ...input, id }];
  emit();

  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, 3500);
}

// Snapshot fixo (array vazio) usado só durante a renderização no servidor —
// no servidor nunca existe toast "pendente", então não precisa reatividade ali.
const snapshotVazio: ToastItem[] = [];

export function useToastStore() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => toasts,
    () => snapshotVazio
  );
}
