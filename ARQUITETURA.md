# Arquitetura — Sistema de Fiado Digital (PWA)

## Stack escolhida e por quê

| Camada | Tecnologia | Motivo |
|---|---|---|
| Frontend | **Next.js 14 (App Router) + TypeScript** | Padrão de mercado para vagas fullstack sênior; SSR/SSG, roteamento por arquivo, ótimo suporte a PWA |
| Estilo | **Tailwind CSS + shadcn/ui** | Mobile-first nativo, componentes acessíveis prontos, altamente valorizado em processos seletivos |
| Estado global | **Zustand** | Leve, sem boilerplate de Redux, ideal para estado de "cliente selecionado / comanda atual" |
| Data fetching | **TanStack Query (React Query)** | Cache, retry e sincronização — essencial para UX offline-first |
| Backend | **NestJS + TypeScript** | Arquitetura modular (Controllers/Services/DTOs), injeção de dependência, é o "Spring Boot do Node" — muito citado em vagas |
| ORM | **Prisma** | Tipagem end-to-end com o frontend, migrations versionadas |
| Banco | **PostgreSQL** | Conforme solicitado — relacional, robusto para saldo/transações |
| Auth | **JWT (access + refresh token)** via `@nestjs/passport` | Padrão stateless, fácil de escalar |
| Scanner | `@zxing/library` (via `@zxing/browser`) | Mais robusto que html5-qrcode para leitura contínua de código de barras (EAN-13/UPC) |
| PDF | `jspdf` + `jspdf-autotable` | Geração client-side do extrato, sem precisar de servidor de renderização |
| PWA | `next-pwa` (wrapper sobre Workbox) | Service Worker, manifest, cache de assets prontos para produção |

---

## Estrutura de Pastas

```
fiado-app/
├── frontend/                          # Next.js App Router
│   ├── public/
│   │   ├── manifest.json              # PWA manifest
│   │   └── icons/                     # ícones 192x192, 512x512, maskable
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   └── login/page.tsx
│   │   │   ├── (dashboard)/
│   │   │   │   ├── clientes/
│   │   │   │   │   ├── page.tsx               # lista + busca fuzzy
│   │   │   │   │   ├── novo/page.tsx
│   │   │   │   │   └── [id]/
│   │   │   │   │       ├── page.tsx           # extrato do cliente
│   │   │   │   │       └── venda/page.tsx     # fluxo de venda fiado (scanner)
│   │   │   │   └── layout.tsx                 # bottom navigation (mobile-first)
│   │   │   ├── layout.tsx                     # root layout (registra o SW)
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── scanner/
│   │   │   │   ├── BarcodeScanner.tsx
│   │   │   │   └── ModalCadastroRapido.tsx
│   │   │   ├── clientes/
│   │   │   │   ├── ClienteCard.tsx
│   │   │   │   └── BuscaClientes.tsx
│   │   │   ├── transacoes/
│   │   │   │   ├── ComandaAtual.tsx
│   │   │   │   ├── ModalPagamento.tsx
│   │   │   │   └── ExtratoPDF.tsx
│   │   │   └── ui/                            # shadcn/ui (button, input, dialog...)
│   │   ├── hooks/
│   │   │   ├── useBarcodeScanner.ts
│   │   │   ├── useClientes.ts                 # React Query hooks
│   │   │   └── useTransacoes.ts
│   │   ├── lib/
│   │   │   ├── api.ts                         # cliente HTTP (fetch/axios) tipado
│   │   │   ├── formatters.ts                  # formatação de moeda/data
│   │   │   ├── whatsapp.ts                    # helper para montar link wa.me
│   │   │   └── pdf.ts                         # geração de extrato em PDF
│   │   ├── stores/
│   │   │   └── useComandaStore.ts              # zustand: cliente + itens da venda atual
│   │   └── types/
│   │       └── index.ts                       # tipos compartilhados (espelham o Prisma)
│   ├── next.config.js                          # config do next-pwa
│   └── package.json
│
├── backend/                            # NestJS
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── strategies/jwt.strategy.ts
│   │   ├── clientes/
│   │   │   ├── clientes.controller.ts
│   │   │   ├── clientes.service.ts
│   │   │   └── dto/
│   │   ├── produtos/
│   │   │   ├── produtos.controller.ts          # GET /produtos/codigo/:barcode
│   │   │   └── produtos.service.ts
│   │   ├── transacoes/
│   │   │   ├── transacoes.controller.ts        # POST venda / POST pagamento
│   │   │   ├── transacoes.service.ts           # regra de cálculo de saldo
│   │   │   └── dto/
│   │   ├── prisma/
│   │   │   └── prisma.service.ts
│   │   └── main.ts
│   └── package.json
│
└── ARQUITETURA.md
```

## Decisões de design importantes

1. **Saldo devedor calculado, não armazenado.** O saldo do cliente é a soma de `COMPRA` menos soma de `PAGAMENTO`. Isso evita bugs de dessincronização — sempre a "fonte da verdade" é o histórico de transações. O backend expõe um endpoint `GET /clientes/:id/saldo` que faz esse agregado no banco (mais rápido que trazer tudo pro front).

2. **Item de transação guarda snapshot do nome/preço.** Mesmo que o comerciante depois mude o preço de um produto no catálogo, o extrato antigo não muda — histórico fica imutável.

3. **Offline-first "leve":** para o MVP, o Service Worker cacheia o *app shell* (assets estáticos) via `next-pwa`, garantindo que o app abra mesmo com conexão ruim. Persistência de dados 100% offline (fila de sincronização) fica como fase 2 — pode evoluir com IndexedDB + background sync.

4. **Multi-tenant simples por `comercianteId`** em todas as tabelas — permite que o mesmo sistema atenda vários comerciantes/lojas sem misturar dados, sem precisar de banco separado por cliente.
