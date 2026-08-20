import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { PrismaService } from "../prisma/prisma.service";
import { obterJwtSecret } from "../jwt-secret";

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: obterJwtSecret(),
      signOptions: { expiresIn: "7d" }, // comerciante fica logado por bastante tempo no celular
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, PrismaService],
  exports: [JwtModule],
})
export class AuthModule {}
