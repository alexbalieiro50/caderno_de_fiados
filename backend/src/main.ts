import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import helmet from "helmet";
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

  // Cabeçalhos HTTP de segurança básica (X-Frame-Options, X-Content-Type-Options,
  // Strict-Transport-Security etc). Não impede ataque nenhum sozinho, mas fecha
  // brechas comuns de configuração — é literalmente 1 linha pra habilitar.
  app.use(helmet());

  // O Render (e a maioria dos serviços de deploy) coloca a aplicação atrás de um
  // proxy reverso. Sem isso, TODA requisição chega com o mesmo IP interno do proxy,
  // e o rate limiting (@nestjs/throttler) trataria todo mundo como um usuário só —
  // um único IP bloqueado bloquearia a loja inteira por engano.
  app.getHttpAdapter().getInstance().set("trust proxy", 1);

  app.enableCors({
    origin: (origin, callback) => {
      // requests sem "origin" (ex: curl, apps mobile nativos) sempre passam
      if (!origin) return callback(null, true);

      const configurada = process.env.FRONTEND_URL;
      const permitido =
        origin === configurada ||
        ORIGENS_PERMITIDAS.some((regex) => regex.test(origin));

      callback(
        permitido ? null : new Error("Origem não permitida pelo CORS"),
        permitido,
      );
    },
  });

  // whitelist: remove campos não declarados no DTO -> evita mass assignment
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  await app.listen(process.env.PORT ?? 3001, "0.0.0.0"); // 0.0.0.0 = aceita conexões de outros dispositivos na rede, não só do próprio PC
}
bootstrap();
