"use client";

import { useToastStore } from "./use-toast";
import { cn } from "@/lib/utils";

export function Toaster() {
  const toasts = useToastStore();

  return (
    <div className="fixed top-4 inset-x-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto rounded-xl px-4 py-3 shadow-lg text-sm animate-in fade-in slide-in-from-top-2",
            t.variant === "destructive" ? "bg-red-600 text-white" : "bg-neutral-900 text-white"
          )}
        >
          <p className="font-medium">{t.title}</p>
          {t.description && <p className="text-xs opacity-80 mt-0.5">{t.description}</p>}
        </div>
      ))}
    </div>
  );
}
