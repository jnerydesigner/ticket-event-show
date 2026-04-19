# IMPELENTATIONS MATCH - Arquitetura Escolhida

## Decisao

A melhor base para modular a aplicacao e o plano do `IMPLEMENTATIONS-2.md`, com ajustes arquiteturais do `IMPLEMENTATIONS.md`.

Motivos:

- `IMPLEMENTATIONS-2.md` tem regra de capacidade mais correta.
- Ele considera mesas com quantidades diferentes de assentos.
- Ele detalha melhor consistencia, transacoes, layout, pagamento e QR Code.
- Mantem a POC simples, mas ja deixa caminho para evoluir.

O `IMPLEMENTATIONS.md` fica como referencia inicial, mas a arquitetura final deve seguir este arquivo.

---

## Arquitetura Final Recomendada

Usar monorepo modular com:

```txt
/
+-- apps
|   +-- frontend
|   |   +-- Next.js
|   +-- backend
|       +-- NestJS + Prisma + DDD
+-- packages
|   +-- contracts
|       +-- Zod schemas compartilhados
+-- infra
|   +-- docker-compose.yml
+-- ia
    +-- IMPLEMENTATIONS.md
    +-- IMPLEMENTATIONS-2.md
    +-- IMPELENTATIONS-MATCH.md
```

## Portas Padrao

- Frontend: `http://localhost:5557`
- Backend: `http://localhost:5558`
- PostgreSQL: porta interna `5432`

> Decisao: manter `3000` e `3333`, como definido no `IMPLEMENTATIONS-2.md`, por serem padroes mais comuns para Next.js e APIs NestJS.

---

## Modularizacao do Backend com DDD

O backend deve ser organizado por contexto de negocio, nao por tipo tecnico.

### Contextos Principais

- `events`
- `tables`
- `orders`
- `tickets`
- `payments`
- `users`
- `capacity`

### Estrutura de Cada Modulo

```txt
apps/backend/src/modules/events
+-- domain
|   +-- entities
|   +-- value-objects
|   +-- repositories
|   +-- services
+-- application
|   +-- use-cases
|   +-- dtos
+-- infrastructure
|   +-- prisma
|   +-- mappers
+-- presentation
    +-- controllers
    +-- pipes
```

### Responsabilidades

- `domain`: regras de negocio puras.
- `application`: casos de uso e orquestracao.
- `infrastructure`: Prisma, banco, mappers e implementacoes externas.
- `presentation`: controllers HTTP, pipes, request/response.

### Regra de Ouro

Controllers nao devem conter regra de negocio.

Use cases nao devem depender diretamente do Prisma Client quando houver logica relevante de dominio.

O dominio nao deve conhecer NestJS, Prisma, HTTP ou bibliotecas de UI.

---

## Bounded Contexts e Modulos

### Events

Responsavel por:

- criar evento;
- editar evento;
- listar eventos;
- gerenciar dados principais do evento;
- persistir `totalCapacity`, `availableCapacity` e `layoutJson`.

Entidades:

- `Event`
- `Zone`
- `TicketType`

### Tables

Responsavel por:

- criar mesa;
- deletar mesa disponivel;
- reservar mesa, se necessario;
- vender mesa;
- validar zona do evento;
- controlar status da mesa.

Entidade:

- `Table`

Status:

- `AVAILABLE`
- `RESERVED`
- `SOLD`

### Capacity

Responsavel por toda regra de capacidade.

Servico de dominio:

- `EventCapacityService`

Metodos:

- `calculateBlockedCapacity(eventId)`
- `calculateSoldUnitTickets(eventId)`
- `calculateAvailableCapacity(eventId)`
- `recalculateEventCapacity(eventId)`

Regra final:

```txt
blockedCapacity = soma dos seats das mesas do evento
availableCapacity = totalCapacity - blockedCapacity - ticketsUnitariosVendidos
```

### Orders

Responsavel por:

- criar pedido;
- comprar ingresso unitario;
- comprar mesa;
- manter status do pedido;
- executar fluxo transacional.

Status:

- `PENDING`
- `PAID`
- `FAILED`
- `CANCELLED`

### Tickets

Responsavel por:

- gerar tickets;
- gerar UUID do ticket;
- gerar QR Code;
- validar ticket no futuro.

Status:

- `ACTIVE`
- `USED`
- `CANCELLED`

### Payments

Responsavel por:

- mock de pagamento;
- aprovar pedido;
- recusar pedido;
- acionar geracao de tickets quando o pedido for pago.

### Users

Responsavel por:

- compradores;
- organizadores;
- associacao com pedidos e eventos.

---

## Prisma e DDD

Prisma deve ficar na camada `infrastructure`.

Exemplo:

```txt
apps/backend/src/modules/events/infrastructure/prisma
+-- prisma-events.repository.ts
+-- prisma-events.mapper.ts
```

O dominio trabalha com entidades e value objects.

O Prisma trabalha com models do banco.

Mappers fazem a conversao entre os dois mundos.

Para a POC, quando a regra for simples, pode-se usar Prisma diretamente no use case. Quando houver regra de negocio critica, como capacidade, compra e mesa, usar repository + service de dominio.

---

## Zod Como Padrao de Validacao

Todas as validacoes de entrada devem usar Zod.

Isso vale para:

- backend;
- frontend;
- variaveis de ambiente;
- payloads de API;
- formularios;
- query params;
- route params;
- respostas compartilhadas, quando fizer sentido.

---

## Package Compartilhado de Contratos

Criar:

```txt
packages/contracts
+-- src
|   +-- events
|   |   +-- event.schemas.ts
|   +-- tables
|   |   +-- table.schemas.ts
|   +-- orders
|   |   +-- order.schemas.ts
|   +-- tickets
|   |   +-- ticket.schemas.ts
|   +-- env
|   |   +-- backend-env.schema.ts
|   |   +-- frontend-env.schema.ts
|   +-- index.ts
```

Exemplo:

```ts
import { z } from "zod";

export const createEventSchema = z.object({
  name: z.string().min(3),
  description: z.string().optional(),
  startsAt: z.coerce.date(),
  totalCapacity: z.number().int().positive(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
```

---

## Validacao com Zod no Backend

### Estrategia

Usar schemas Zod vindos de `packages/contracts`.

No NestJS, validar requests com:

- `nestjs-zod`, ou
- `ZodValidationPipe` proprio.

### Onde Validar

- `body`;
- `params`;
- `query`;
- env;
- retornos criticos, se necessario.

### Exemplo de Pipe

```ts
import { BadRequestException, PipeTransform } from "@nestjs/common";
import { ZodSchema } from "zod";

export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) {}

  transform(value: unknown) {
    const result = this.schema.safeParse(value);

    if (!result.success) {
      throw new BadRequestException(result.error.flatten());
    }

    return result.data;
  }
}
```

### Exemplo de Controller

```ts
@Post()
create(
  @Body(new ZodValidationPipe(createEventSchema))
  body: CreateEventInput,
) {
  return this.createEventUseCase.execute(body);
}
```

---

## Validacao com Zod no Frontend

### Estrategia

Usar os mesmos schemas do pacote `packages/contracts`.

Para formularios, usar:

- `react-hook-form`;
- `@hookform/resolvers/zod`;
- schemas compartilhados.

### Exemplo

```ts
const form = useForm<CreateEventInput>({
  resolver: zodResolver(createEventSchema),
});
```

### Regra

O frontend valida para melhorar UX.

O backend valida para garantir seguranca e consistencia.

Nunca confiar somente na validacao do frontend.

---

## Validacao de .env com Zod

### Backend

Criar:

```txt
apps/backend/src/config/env.ts
```

Exemplo:

```ts
import { z } from "zod";

const backendEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(3333),
  DATABASE_URL: z.string().url(),
  FRONTEND_URL: z.string().url().default("http://localhost:3000"),
});

export const env = backendEnvSchema.parse(process.env);
```

### Frontend

Criar:

```txt
apps/frontend/src/config/env.ts
```

Exemplo:

```ts
import { z } from "zod";

const frontendEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url().default("http://localhost:5557"),
});

export const env = frontendEnvSchema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});
```

### Regra

- Backend pode validar qualquer env.
- Frontend deve expor apenas envs com prefixo `NEXT_PUBLIC_`.
- Falha de env deve quebrar o boot da aplicacao.

---

## Fluxo de Compra Recomendado

### Pedido Unitario

1. Validar payload com Zod.
2. Abrir transacao Prisma.
3. Buscar evento e ticket type.
4. Recalcular ou validar capacidade.
5. Criar pedido como `PENDING`.
6. Nao gerar ticket ativo ainda.
7. Aguardar pagamento mock.

### Pedido de Mesa

1. Validar payload com Zod.
2. Abrir transacao Prisma.
3. Buscar mesa pelo `tableId`.
4. Validar se pertence ao evento.
5. Validar se esta `AVAILABLE`.
6. Marcar mesa como `RESERVED` ou manter pendente via order.
7. Criar pedido como `PENDING`.
8. Aguardar pagamento mock.

### Pagamento Aprovado

1. Validar `orderId` com Zod.
2. Abrir transacao Prisma.
3. Buscar pedido.
4. Se unitario, gerar quantidade de tickets.
5. Se mesa, gerar `N` tickets, onde `N = seats`.
6. Marcar mesa como `SOLD`, quando for compra de mesa.
7. Marcar pedido como `PAID`.
8. Recalcular capacidade.

### Pagamento Recusado

1. Marcar pedido como `FAILED`.
2. Liberar mesa reservada, se houver.
3. Nao gerar tickets ativos.

---

## Endpoints Minimos da POC

### Events

- `POST /events`
- `GET /events`
- `GET /events/:id`
- `PATCH /events/:id`
- `DELETE /events/:id`
- `POST /events/:id/layout`
- `GET /events/:id/layout`

### Zones

- `POST /events/:id/zones`
- `GET /events/:id/zones`

### Tables

- `POST /events/:id/tables`
- `GET /events/:id/tables`
- `DELETE /events/:id/tables/:tableId`

### Orders

- `POST /orders`
- `GET /orders/:id`
- `POST /orders/:id/pay`

### Tickets

- `GET /tickets/:id`
- `GET /orders/:id/tickets`

---

## Modelo Prisma Recomendado

Entidades minimas:

- `User`
- `Event`
- `TicketType`
- `Zone`
- `Table`
- `Order`
- `Ticket`

Enums:

- `UserRole`
- `TableStatus`
- `OrderStatus`
- `TicketStatus`
- `OrderItemType`

Campos criticos em `Event`:

- `totalCapacity`
- `availableCapacity`
- `layoutJson`

Campos criticos em `Ticket`:

- `code`
- `qrCode`
- `status`

Campos criticos em `Order`:

- `status`
- `type`
- `quantity`
- `eventId`
- `tableId`
- `ticketTypeId`
- `buyerId`

---

## Ordem de Implementacao Ajustada

1. Criar monorepo com `apps`, `packages` e `infra`.
2. Criar `packages/contracts` com Zod.
3. Criar backend NestJS.
4. Configurar Zod para `.env` do backend.
5. Configurar Prisma e PostgreSQL.
6. Criar schema Prisma core.
7. Criar modulos DDD do backend.
8. Implementar CRUD de eventos.
9. Implementar zonas e mesas.
10. Implementar capacidade no dominio.
11. Implementar pedidos com transacao.
12. Implementar mock de pagamento.
13. Implementar geracao de tickets e QR Code.
14. Criar frontend Next.js.
15. Configurar Zod para `.env` do frontend.
16. Usar schemas Zod compartilhados nos formularios.
17. Implementar fluxo comprador.
18. Implementar dashboard organizador.
19. Fechar Docker Compose com postgres, backend e frontend.

---

## Decisoes Finais

- Arquitetura escolhida: monorepo modular com DDD no backend.
- Base principal: `IMPLEMENTATIONS-2.md`.
- Backend: NestJS organizado por contexto e camadas DDD.
- Banco: PostgreSQL com Prisma.
- Validacao: Zod em tudo que entra no sistema.
- Contratos: schemas Zod compartilhados em `packages/contracts`.
- Frontend: Next.js consumindo schemas compartilhados.
- Infra: Docker Compose com postgres, backend e frontend.
- Capacidade: regra centralizada no dominio, nunca no frontend.
- Pagamento: mock com pedidos `PENDING`, `PAID`, `FAILED` e `CANCELLED`.
