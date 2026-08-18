import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { AppModule } from "./app.module";

// Além do localhost, libera qualquer origem de rede local (192.168.x.x / 10.x.x.x,
// os intervalos que o roteador de casa costuma usar) e domínios do ngrok — assim dá
// pra testar no celular sem precisar editar variável de ambiente toda vez que o IP mudar.
// Em produção real, isso deve ser restrito só ao domínio final do frontend.
const ORIGENS_PERMITIDAS = [
  /^http:\/\/localhost:\d+$/,
  /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:\d+$/,
  /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}:\d+$/,
  /^https:\/\/.*\.ngrok(-free)?\.app$/,
];

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: (origin, callback) => {
      // requests sem "origin" (ex: curl, apps mobile nativos) sempre passam
      if (!origin) return callback(null, true);

      const configurada = process.env.FRONTEND_URL;
      const permitido = origin === configurada || ORIGENS_PERMITIDAS.some((regex) => regex.test(origin));

      callback(permitido ? null : new Error("Origem não permitida pelo CORS"), permitido);
    },
  });

  // whitelist: remove campos não declarados no DTO -> evita mass assignment
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  await app.listen(process.env.PORT ?? 3001, "0.0.0.0"); // 0.0.0.0 = aceita conexões de outros dispositivos na rede, não só do próprio PC
}
bootstrap();
