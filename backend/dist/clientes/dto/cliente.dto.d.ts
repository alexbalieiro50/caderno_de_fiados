export declare class CriarClienteDto {
    nome: string;
    apelido?: string;
    telefone?: string;
    observacao?: string;
}
declare const AtualizarClienteDto_base: import("@nestjs/mapped-types").MappedType<Partial<CriarClienteDto>>;
export declare class AtualizarClienteDto extends AtualizarClienteDto_base {
}
export {};
