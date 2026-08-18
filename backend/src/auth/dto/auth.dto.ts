import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator";

export class RegistrarComercianteDto {
  @IsString()
  @IsNotEmpty()
  nomeLoja: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  senha: string;

  @IsOptional()
  @IsString()
  telefone?: string;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  senha: string;
}

export class AtualizarPerfilDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nomeLoja?: string;

  @IsOptional()
  @IsString()
  telefone?: string;

  @IsOptional()
  @IsString()
  chavePix?: string;
}
