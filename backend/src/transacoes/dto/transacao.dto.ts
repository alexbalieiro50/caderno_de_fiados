import { Type } from "class-transformer";
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  ValidateNested,
} from "class-validator";
import { FormaPagamento } from "@prisma/client";

export class ItemCompraDto {
  @IsOptional()
  @IsUUID()
  produtoId?: string | null;

  @IsString()
  @IsNotEmpty()
  descricao!: string;

  @IsNumber()
  @IsPositive()
  quantidade!: number;

  @IsNumber()
  @IsPositive()
  precoUnitario!: number;
}

export class CriarCompraDto {
  @IsUUID()
  clienteId!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemCompraDto)
  itens!: ItemCompraDto[];

  @IsOptional()
  @IsString()
  observacao?: string;
}

export class CriarPagamentoDto {
  @IsUUID()
  clienteId!: string;

  @IsNumber()
  @IsPositive()
  valor!: number;

  @IsEnum(FormaPagamento)
  formaPagamento!: FormaPagamento;

  @IsOptional()
  @IsString()
  observacao?: string;
}
