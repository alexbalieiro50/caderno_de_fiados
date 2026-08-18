import { FormaPagamento } from "@prisma/client";
export declare class ItemCompraDto {
    produtoId?: string | null;
    descricao: string;
    quantidade: number;
    precoUnitario: number;
}
export declare class CriarCompraDto {
    clienteId: string;
    itens: ItemCompraDto[];
    observacao?: string;
}
export declare class CriarPagamentoDto {
    clienteId: string;
    valor: number;
    formaPagamento: FormaPagamento;
    observacao?: string;
}
