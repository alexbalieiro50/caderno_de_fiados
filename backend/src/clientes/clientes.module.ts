import { Module } from "@nestjs/common";
import { ClientesController } from "./clientes.controller";
import { ClientesService } from "./clientes.service";
import { PrismaService } from "../prisma/prisma.service";
import { TransacoesModule } from "../transacoes/transacoes.module";

@Module({
  imports: [TransacoesModule],
  controllers: [ClientesController],
  providers: [ClientesService, PrismaService],
})
export class ClientesModule {}
