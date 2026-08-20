import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { ClientesModule } from "./clientes/clientes.module";
import { ProdutosModule } from "./produtos/produtos.module";
import { TransacoesModule } from "./transacoes/transacoes.module";
import { AuthModule } from "./auth/auth.module";
import { RelatoriosModule } from "./relatorios/relatorios.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Limite geral: 60 requisições por minuto por IP. Rotas sensíveis (login,
    // registro) têm um limite bem mais apertado, configurado direto nelas com @Throttle.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
    AuthModule,
    ClientesModule,
    ProdutosModule,
    TransacoesModule,
    RelatoriosModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
