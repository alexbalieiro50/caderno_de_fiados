import { PartialType } from "@nestjs/mapped-types";
import {
  IsOptional,
  IsString,
  IsNotEmpty,
  Matches,
  MaxLength,
} from "class-validator";

export class CriarClienteDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nome!: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  apelido?: string;

  // Só dígitos, 10 (fixo+DDD) ou 11 (celular+DDD) — o frontend já envia limpo,
  // mas nunca confiamos só no frontend: alguém pode chamar a API direto.
  @IsOptional()
  @Matches(/^\d{10,11}$/, {
    message: "Telefone deve conter 10 ou 11 dígitos (com DDD), só números.",
  })
  telefone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  observacao?: string;
}

// PartialType torna todos os campos opcionais — essencial para PATCH,
// onde o comerciante pode enviar só o campo que mudou (ex: só o telefone).
export class AtualizarClienteDto extends PartialType(CriarClienteDto) {}
