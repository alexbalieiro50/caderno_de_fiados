import { Module } from "@nestjs/common";
import { TransacoesController } from "./transacoes.controller";
import { TransacoesService } from "./transacoes.service";
import { PrismaService } from "../prisma/prisma.service";

@Module({
  controllers: [TransacoesController],
  providers: [TransacoesService, PrismaService],
  exports: [TransacoesService],
})
export class TransacoesModule {}
