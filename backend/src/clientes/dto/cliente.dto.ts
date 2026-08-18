import { PartialType } from "@nestjs/mapped-types";
import { IsOptional, IsString, IsNotEmpty, MaxLength } from "class-validator";

export class CriarClienteDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nome: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  apelido?: string;

  @IsOptional()
  @IsString()
  telefone?: string;

  @IsOptional()
  @IsString()
  observacao?: string;
}

// PartialType torna todos os campos opcionais — essencial para PATCH,
// onde o comerciante pode enviar só o campo que mudou (ex: só o telefone).
export class AtualizarClienteDto extends PartialType(CriarClienteDto) {}
