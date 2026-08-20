import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class RegistrarComercianteDto {
  @IsString()
  @IsNotEmpty()
  nomeLoja!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  @Matches(/(?=.*[a-zA-Z])(?=.*\d)/, { message: "A senha precisa ter pelo menos uma letra e um número." })
  senha!: string;

  @IsOptional()
  @IsString()
  telefone?: string;
}

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  senha!: string;
}

export class AtualizarPerfilDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  nomeLoja?: string;

  @IsOptional()
  @Matches(/^\d{10,11}$/, { message: "Telefone deve conter 10 ou 11 dígitos (com DDD), só números." })
  telefone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(140)
  chavePix?: string;
}
