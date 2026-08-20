"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const helmet_1 = require("helmet");
const app_module_1 = require("./app.module");
const ORIGENS_PERMITIDAS = [
    /^http:\/\/localhost:\d+$/,
    /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:\d+$/,
    /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}:\d+$/,
    /^https:\/\/.*\.ngrok(-free)?\.app$/,
];
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.use((0, helmet_1.default)());
    app.getHttpAdapter().getInstance().set("trust proxy", 1);
    app.enableCors({
        origin: (origin, callback) => {
            if (!origin)
                return callback(null, true);
            const configurada = process.env.FRONTEND_URL;
            const permitido = origin === configurada ||
                ORIGENS_PERMITIDAS.some((regex) => regex.test(origin));
            callback(permitido ? null : new Error("Origem não permitida pelo CORS"), permitido);
        },
    });
    app.useGlobalPipes(new common_1.ValidationPipe({ whitelist: true, transform: true }));
    await app.listen(process.env.PORT ?? 3001, "0.0.0.0");
}
bootstrap();
//# sourceMappingURL=main.js.map