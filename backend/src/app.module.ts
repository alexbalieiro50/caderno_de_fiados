import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ClientesModule } from "./clientes/clientes.module";
import { ProdutosModule } from "./produtos/produtos.module";
import { TransacoesModule } from "./transacoes/transacoes.module";
import { AuthModule } from "./auth/auth.module";
import { RelatoriosModule } from "./relatorios/relatorios.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    ClientesModule,
    ProdutosModule,
    TransacoesModule,
    RelatoriosModule,
  ],
})
export class AppModule {}
