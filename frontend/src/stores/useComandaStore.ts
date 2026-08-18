import { create } from "zustand";

export interface ItemComanda {
  /** id temporário local, até a transação ser salva no backend */
  idTemp: string;
  produtoId: string | null; // null = item avulso
  descricao: string;
  quantidade: number;
  precoUnitario: number;
}

interface ComandaState {
  clienteId: string | null;
  clienteNome: string | null;
  itens: ItemComanda[];

  selecionarCliente: (id: string, nome: string) => void;
  /** Retorna o idTemp do item afetado (novo ou mesclado com um existente) */
  adicionarItem: (item: Omit<ItemComanda, "idTemp">) => string;
  removerItem: (idTemp: string) => void;
  alterarQuantidade: (idTemp: string, quantidade: number) => void;
  limparComanda: () => void;
  total: () => number;
}

export const useComandaStore = create<ComandaState>((set, get) => ({
  clienteId: null,
  clienteNome: null,
  itens: [],

  selecionarCliente: (id, nome) => set({ clienteId: id, clienteNome: nome, itens: [] }),

  adicionarItem: (item) => {
    // Se o mesmo produto já está na comanda, só incrementa a quantidade
    // em vez de criar uma nova linha (evita listas gigantes de itens repetidos)
    const existente = item.produtoId && get().itens.find((i) => i.produtoId === item.produtoId);

    if (existente) {
      set((state) => ({
        itens: state.itens.map((i) =>
          i.idTemp === existente.idTemp ? { ...i, quantidade: i.quantidade + item.quantidade } : i
        ),
      }));
      return existente.idTemp;
    }

    const idTemp = crypto.randomUUID();
    set((state) => ({ itens: [...state.itens, { ...item, idTemp }] }));
    return idTemp;
  },

  removerItem: (idTemp) => set((state) => ({ itens: state.itens.filter((i) => i.idTemp !== idTemp) })),

  alterarQuantidade: (idTemp, quantidade) =>
    set((state) => ({
      itens: state.itens.map((i) => (i.idTemp === idTemp ? { ...i, quantidade: Math.max(quantidade, 0.01) } : i)),
    })),

  limparComanda: () => set({ clienteId: null, clienteNome: null, itens: [] }),

  total: () => get().itens.reduce((soma, i) => soma + i.quantidade * i.precoUnitario, 0),
}));
