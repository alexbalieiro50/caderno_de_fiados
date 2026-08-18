# Quickstart — Windows (copie e cole em ordem)

> Comandos escritos para o **PowerShell** (o terminal padrão do VS Code no Windows).
> Se você usa o **cmd.exe** clássico, alguns comandos abaixo têm nota específica.

## 0. Pré-requisitos
- **Node.js 20+**: baixe em nodejs.org (instalador `.msi`, marca a opção de adicionar ao PATH)
- **Docker Desktop**: baixe em docker.com (recomendado — evita instalar Postgres manualmente)
- **VS Code**

Confirme no terminal do VS Code (Ctrl+`):
```powershell
node -v
docker -v
```

---

## 1. Banco de dados (um único comando, via Docker)
```powershell
docker compose up -d
```
Isso sobe um Postgres em `localhost:5432` já com o banco `fiado_db` criado.

> Se o Docker Desktop não estiver aberto, o comando acima falha — abra o Docker Desktop primeiro
> e espere o ícone da baleia ficar "Engine running" na bandeja do sistema.

---

## 2. Backend (terminal 1)
```powershell
cd backend
Copy-Item .env.example .env
npm install
npx prisma migrate dev --name init
"CREATE EXTENSION IF NOT EXISTS pg_trgm;" | npx prisma db execute --stdin
npm run start:dev
```
✅ API no ar em **http://localhost:3001**

Deixe esse terminal aberto rodando.

---

## 3. Frontend (terminal 2)
Abra um **novo terminal** no VS Code: clique no ícone `+` no painel de terminal (ou `Ctrl+Shift+5`).

```powershell
cd frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```
✅ App no ar em **http://localhost:3000**

---

## 4. Primeiro acesso
Abra **http://localhost:3000/login** no navegador e clique em "Ainda não tem conta? Cadastre sua loja".
Preencha nome da loja, e-mail e senha — isso já cria o comerciante e leva direto para a lista de clientes.

---

## 5. Testando o PWA de verdade (instalação + offline)
O `npm run dev` **desativa o Service Worker de propósito** (o `next.config.js` está configurado assim,
porque cache agressivo durante desenvolvimento atrapalha ver suas próprias mudanças). Pra testar
instalação na tela inicial e comportamento offline, é preciso rodar o build de produção:

```powershell
cd frontend
npm run build
npm run start
```

Abra **http://localhost:3000** de novo — agora o ícone de "Instalar app" deve aparecer na barra de
endereço do Chrome/Edge. No celular (via ngrok ou rede local com HTTPS), o navegador oferece
"Adicionar à tela inicial" automaticamente depois de alguns segundos de uso.

---

## Erros comuns no Windows

| Erro | Causa provável | Solução |
|---|---|---|
| `'cp' não é reconhecido` ou `'Copy-Item' ...` | Terminal é o **cmd.exe**, não PowerShell | No cmd.exe use `copy .env.example .env` (sem o `Item`). Ou troque o terminal padrão do VS Code para PowerShell: `Ctrl+Shift+P` → "Terminal: Select Default Profile" → PowerShell |
| `node-gyp` ou `bcrypt` falha no `npm install` | Falta o Visual Studio Build Tools (compilação nativa) | Mais rápido: trocar `bcrypt` por `bcryptjs` no `backend/package.json` e no `import * as bcrypt from "bcrypt"` de `auth.service.ts` (troca para `"bcryptjs"`, API idêntica). Alternativa: instalar `npm install --global windows-build-tools` (mais demorado) |
| `docker: error during connect` | Docker Desktop fechado | Abrir o Docker Desktop e esperar carregar antes de rodar `docker compose up -d` |
| Execução de scripts bloqueada (`.ps1 cannot be loaded because running scripts is disabled`) | Política de execução do PowerShell | Rodar uma vez como administrador: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| Porta 3000 ou 3001 já em uso | Outro processo Node ainda rodando de um teste anterior | `Get-Process -Name node \| Stop-Process -Force` e rodar de novo |
| Câmera não abre no celular | Sem HTTPS fora do localhost | Testar primeiro no PC (`localhost`), depois usar `npx ngrok http 3000` para testar no celular |
| 401 em todas as rotas | Token expirado (dura 7 dias) ou localStorage limpo | Fazer login de novo em `/login` |

---

## Dica: dois terminais ao mesmo tempo
No VS Code, o painel de terminal aceita várias abas lado a lado. Depois de abrir o terminal do
backend (passo 2), clique no ícone de "split terminal" (dois retângulos, canto superior direito
do painel) em vez de abrir uma janela nova — assim você vê os logs dos dois serviços na mesma tela.
