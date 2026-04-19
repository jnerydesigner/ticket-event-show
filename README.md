# Ticket Event Show

POC monorepo para compra de ingressos e mesas, com backend NestJS + Prisma, frontend Next.js, contratos Zod compartilhados e PostgreSQL.

Este README e a documentacao principal do projeto. Sempre que a arquitetura, os comandos, as regras de negocio ou o fluxo da aplicacao mudarem, este arquivo deve ser atualizado junto com o codigo.

## Objetivo da POC

Entregar um fluxo funcional para:

- organizador criar eventos;
- organizador criar zonas e mesas;
- sistema recalcular capacidade automaticamente;
- comprador comprar ingresso unitario;
- comprador comprar mesa;
- pedido passar por pagamento mock;
- sistema gerar tickets com QR Code;
- frontend exibir o QR Code dos tickets comprados.

## Como a Aplicacao Funciona

A aplicacao tem dois lados principais:

- Comprador: acessa `http://localhost:3000`, escolhe evento, compra ingresso unitario ou mesa e visualiza os QRs.
- Organizador: acessa `http://localhost:3000/organizer`, cria evento, cria zonas, cria mesas e salva layout simples em grid.

O backend roda em `http://localhost:3333` e centraliza todas as regras de dominio. O frontend valida dados para melhorar a experiencia, mas o backend sempre valida novamente antes de persistir qualquer coisa.

## Estrutura

```txt
apps/backend
  NestJS + Prisma + DDD leve

apps/frontend
  Next.js + Tailwind CSS + shadcn/ui + Zustand + TanStack Query

packages/contracts
  Schemas Zod compartilhados entre backend e frontend

infra/docker-compose.yml
  PostgreSQL, backend e frontend
```

## Arquitetura

O projeto usa monorepo com workspaces npm.

```txt
/
+-- apps
|   +-- backend
|   +-- frontend
+-- packages
|   +-- contracts
+-- infra
+-- ia
```

### Backend

Backend em NestJS com modularizacao inspirada em DDD.

Os modulos ficam em:

```txt
apps/backend/src/modules
```

Contextos implementados:

- `events`
- `tables`
- `orders`
- `tickets`
- `capacity`
- `prisma`

Camadas usadas nos modulos de negocio:

- `domain`: entidades e servicos de dominio.
- `application`: use cases e orquestracao.
- `infrastructure`: Prisma, mappers e persistencia quando necessario.
- `presentation`: controllers HTTP e pipes.

Aliases usados no NestJS:

- `@modules/*`
- `@config/*`
- `@common/*`

Exemplo:

```ts
import { PrismaModule } from "@modules/prisma/prisma.module";
import { env } from "@config/env";
import { ZodValidationPipe } from "@common/pipes/zod-validation.pipe";
```

### Frontend

Frontend em Next.js App Router.

Padroes obrigatorios do frontend:

- Tailwind CSS para estilos.
- shadcn/ui como base de componentes.
- TanStack Query, tambem conhecido como React Query, para estado vindo da API.
- Zustand para estado compartilhado de UI/tela/fluxo.
- Zod para validacao de formularios e payloads.

Evite CSS manual para componentes novos. O arquivo `apps/frontend/src/app/globals.css` deve ficar concentrado em Tailwind, tokens globais e variaveis de tema.

Telas principais:

- `/`: fluxo do comprador.
- `/organizer`: dashboard simples do organizador.

Componentes UI ficam em:

```txt
apps/frontend/src/components/ui
```

Estado global fica em:

```txt
apps/frontend/src/stores
```

Queries e mutations de API ficam em:

```txt
apps/frontend/src/lib/queries.ts
```

Configuracoes relevantes:

- `apps/frontend/tailwind.config.ts`
- `apps/frontend/postcss.config.mjs`
- `apps/frontend/components.json`

### React Query vs Zustand

Use TanStack Query quando o dado pertence ao servidor:

- listas vindas da API;
- detalhes buscados por endpoint;
- mutations como criar evento, criar mesa e comprar;
- cache;
- loading/error de requests;
- invalidacao depois de escrita.

Use Zustand quando o dado pertence a UI ou ao fluxo local:

- evento selecionado;
- mesa selecionada;
- pedido atual exibido depois do checkout;
- mensagens temporarias de tela;
- filtros ou estados compartilhados entre componentes.

Evite guardar em Zustand uma copia manual de dados que ja estao no cache do TanStack Query.

### Contracts

O pacote `packages/contracts` centraliza schemas Zod e tipos inferidos.

Ele deve ser usado pelos dois lados:

- backend: valida `body`, `params`, `query` e `.env`;
- frontend: valida formularios, payloads e `.env`.

## Regra de Capacidade

A capacidade e regra de dominio do backend.

```txt
blockedCapacity = soma dos seats de todas as mesas do evento
availableCapacity = totalCapacity - blockedCapacity - ticketsUnitariosVendidos
```

Regras importantes:

- criar mesa reduz a capacidade disponivel;
- deletar mesa disponivel recalcula capacidade;
- mesa vendida nao pode ser deletada;
- compra de ingresso unitario nao pode ultrapassar `availableCapacity`;
- compra de mesa gera um ticket por assento;
- frontend nunca decide disponibilidade sozinho.

## Fluxo de Compra

### Ingresso Unitario

1. Comprador seleciona evento.
2. Comprador informa quantidade.
3. Frontend valida payload com Zod.
4. Backend valida payload com Zod.
5. Backend cria pedido `PENDING`.
6. Pagamento mock aprova pedido.
7. Backend gera tickets com UUID e QR Code.
8. Backend marca pedido como `PAID`.
9. Frontend exibe QRs.

### Mesa

1. Comprador escolhe uma mesa `AVAILABLE`.
2. Backend reserva a mesa como `RESERVED`.
3. Backend cria pedido `PENDING`.
4. Pagamento mock aprova pedido.
5. Backend gera `N` tickets, onde `N = seats`.
6. Backend marca mesa como `SOLD`.
7. Backend marca pedido como `PAID`.

Se o pagamento falhar, o pedido vira `FAILED` e a mesa volta para `AVAILABLE`.

## Endpoints Principais

### Events

- `POST /events`
- `GET /events`
- `GET /events/:id`
- `PATCH /events/:id`
- `DELETE /events/:id`
- `POST /events/:eventId/layout`
- `GET /events/:eventId/layout`

### Zones

- `POST /events/:eventId/zones`
- `GET /events/:eventId/zones`

### Tables

- `POST /events/:eventId/tables`
- `GET /events/:eventId/tables`
- `DELETE /events/:eventId/tables/:tableId`

### Orders

- `POST /orders`
- `GET /orders/:id`
- `POST /orders/:id/pay`

### Tickets

- `GET /tickets/:id`
- `GET /orders/:id/tickets`

## Requisitos

- Node.js 20+
- npm
- Docker, para PostgreSQL e ambiente completo

## Desenvolvimento local

1. Instale dependencias:

```bash
npm install
```

2. Crie o `.env` a partir do exemplo:

```bash
cp .env.example .env
```

3. Suba o PostgreSQL:

```bash
docker compose -f infra/docker-compose.yml up postgres
```

4. Rode migrations e gere o client Prisma:

```bash
npm run prisma:migrate
npm run prisma:generate
```

5. Rode backend e frontend:

```bash
npm run dev:backend
npm run dev:frontend
```

Backend: `http://localhost:3333`

Frontend: `http://localhost:3000`

## Uso Manual da POC

1. Abra `http://localhost:3000/organizer`.
2. Crie um evento.
3. Crie uma zona, por exemplo `VIP`.
4. Crie mesas com quantidade de lugares.
5. Clique em `Salvar layout automatico`.
6. Abra `http://localhost:3000`.
7. Selecione o evento.
8. Compre ingresso unitario ou clique em uma mesa disponivel.
9. Confira os QR Codes gerados.

## Docker completo

```bash
docker compose -f infra/docker-compose.yml up --build
```

## Variaveis de Ambiente

Exemplo em `.env.example`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ticket_event_show?schema=public"
PORT=3333
FRONTEND_URL="http://localhost:3000"
NEXT_PUBLIC_API_URL="http://localhost:3333"
```

Regras:

- backend valida env com Zod em `apps/backend/src/config/env.ts`;
- frontend valida env com Zod em `apps/frontend/src/config/env.ts`;
- frontend deve usar apenas variaveis publicas com prefixo `NEXT_PUBLIC_`.

## Validacoes

- Backend valida `body`, `params` e `.env` com Zod.
- Frontend valida formularios e `.env` com Zod.
- `packages/contracts` centraliza schemas compartilhados.

## Padroes de Frontend

Sempre que uma tela ou componente novo for criado:

- use Tailwind CSS para layout e estilos;
- use componentes em `apps/frontend/src/components/ui` no padrao shadcn/ui;
- crie novos componentes UI no mesmo estilo quando necessario;
- use TanStack Query para dados de API, cache e mutations;
- use Zustand para estado que precisa ser compartilhado entre partes da tela ou entre fluxos, desde que nao seja dado de servidor;
- mantenha estados puramente locais com `useState` apenas quando forem exclusivos de um input ou componente pequeno;
- use schemas Zod de `packages/contracts` para validar payloads antes de chamar a API.

Dependencias principais:

- `tailwindcss`
- `postcss`
- `autoprefixer`
- `class-variance-authority`
- `clsx`
- `tailwind-merge`
- `zustand`
- `@tanstack/react-query`

## Scripts

```bash
npm run typecheck
npm run build
npm run prisma:generate
npm run prisma:migrate
```

## Verificacao

Comandos usados para validar a POC:

```bash
npm run typecheck
npm run build
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ticket_event_show?schema=public" npx prisma validate --schema apps/backend/prisma/schema.prisma
```

Para conferir API viva:

```bash
curl http://localhost:3333/events
```

Resposta inicial esperada:

```json
[]
```

## Decisoes de Implementacao

- O README da raiz e a referencia principal de funcionamento do projeto.
- A regra de capacidade fica somente no backend.
- Zod e o padrao oficial de validacao.
- `packages/contracts` evita duplicacao de schemas entre frontend e backend.
- Tailwind CSS e shadcn/ui sao o padrao visual do frontend.
- Zustand e o padrao para estado compartilhado no frontend.
- TanStack Query e o padrao para estado de servidor, cache e mutations no frontend.
- Prisma fica como camada de persistencia.
- Pedidos nascem como `PENDING`.
- Tickets sao gerados quando pagamento mock vira `PAID`.
- Mesa fica `RESERVED` enquanto o pedido esta pendente e `SOLD` depois do pagamento aprovado.

## Proximos Passos

- Adicionar autenticacao real de comprador e organizador.
- Criar testes automatizados para capacidade, compra de mesa e pagamento.
- Adicionar tela de validacao de QR Code.
- Melhorar dashboard de vendas do organizador.
- Criar seed de desenvolvimento com evento, zona e mesas.
