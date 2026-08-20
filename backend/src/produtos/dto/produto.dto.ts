import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Min,
  MaxLength,
} from "class-validator";

export class CriarProdutoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nome!: string;

  @IsNumber()
  @IsPositive()
  preco!: number;

  // Opcional: produtos de granel (ex: "Feijão a granel") não têm código de barras.
  // Cadastrados manualmente pelo catálogo, em vez de via scanner.
  @IsOptional()
  @IsString()
  codigoBarras?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  estoque?: number;
}

export class AtualizarProdutoDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nome?: string;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  preco?: number;

  @IsOptional()
  @IsString()
  codigoBarras?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  estoque?: number;
}
