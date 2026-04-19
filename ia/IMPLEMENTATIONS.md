# IMPLEMENTATIONS

## Objetivo

Transformar o plano de POC em uma implementação organizada e executável.

## Estrutura do projeto

- /apps
  - /frontend (Next.js)
  - /backend (NestJS)
- /infra
  - docker-compose.yml

## STEP 1 — Fundação do Projeto (Base Técnica)

### Objetivo

Criar o esqueleto da aplicação.

### Ações

- Criar estrutura monolito modular.
- Subir serviços:
  - PostgreSQL
  - Backend
  - Frontend
- Configurar Prisma no backend.

### DoD

- Backend rodando em `localhost:5555`
- Frontend rodando em `localhost:5554`
- Banco conectado via Prisma

## STEP 2 — Modelagem do Domínio (CORE)

### Objetivo

Criar entidades que sustentam o sistema.

### Ações

Criar schema Prisma com:

- Event
- TicketType
- Zone
- Table
- Ticket
- Order
- User

### Regra crítica

Adicionar em `Event`:

- `totalCapacity`
- `availableCapacity`

### DoD

- Migrations aplicadas
- CRUD básico de `Event` funcionando

## STEP 3 — Regra de Capacidade (CORE DO NEGÓCIO)

### Objetivo

Implementar a regra que define a capacidade por mesas.

### Regra

`availableCapacity = totalCapacity - (tables * seatsPerTable)`

### Ações

- Criar serviço: `EventCapacityService`
- Métodos:
  - `calculateBlockedCapacity()`
  - `calculateAvailableCapacity()`
- Atualizar sempre que:
  - criar mesa
  - deletar mesa

### Importante

- Isso é regra de domínio, não frontend.

### DoD

- Criar mesas reduz capacidade automaticamente
- Não permite overbooking

## STEP 4 — Gestão de Mesas

### Objetivo

Permitir criação e controle de mesas.

### Ações

- Endpoint: `POST /events/:id/tables`
- Criar mesa com:
  - `tableNumber`
  - `seats`
  - `zoneId`
- Status:
  - `AVAILABLE`
  - `RESERVED`
  - `SOLD`

### Regra

- Criar mesa → recalcular capacidade
- Vender mesa → gera N tickets

### DoD

- Mesas aparecem no banco
- Capacidade recalculada corretamente

## STEP 5 — Layout do Evento (Matriz)

### Objetivo

Representar visualmente o evento.

### Ações

- Criar campo em `Event`: `layoutJson`
- Estrutura:
  ```json
  [
    { "type": "TABLE", "id": "T1", "x": 1, "y": 2 },
    { "type": "VIP", "id": "Z1", "x": 3, "y": 4 }
  ]
  ```
- Criar endpoint: `POST /events/:id/layout`

### Estratégia

- Não complicar com canvas agora
- Usar grid simples (POC)

### DoD

- Layout salvo no banco
- Retornado via API

## STEP 6 — Compra de Ingresso

### Objetivo

Implementar o fluxo principal do sistema.

### Ações

- Criar endpoint: `POST /orders`

### Fluxos

- Ingresso unitário:
  - verificar disponibilidade
  - reduzir `availableCapacity`
  - criar ticket
- Mesa:
  - verificar status da mesa
  - gerar N tickets
  - marcar mesa como `SOLD`

### Validações

- impedir compra duplicada de mesa
- impedir compra sem estoque

### DoD

- Pedido criado
- Tickets gerados corretamente

## STEP 7 — Geração de QR Code

### Objetivo

Garantir validação do ingresso.

### Ações

- Gerar UUID: `ticket.code = uuid()`
- Gerar QR com biblioteca `qrcode`
- Salvar QR no ticket

### DoD

- Ticket possui QR único
- Pode ser exibido no frontend

## STEP 8 — Frontend (Comprador)

### Objetivo

Permitir o fluxo de compra completo ao usuário.

### Telas

- Lista de eventos
- Detalhe do evento
- Seleção:
  - ingresso normal
  - mesa (via layout)
- Checkout
- Tela de ingresso (QR)

### DoD

- Usuário consegue comprar
- QR exibido

## STEP 9 — Dashboard do Organizador

### Objetivo

Permitir o organizador controlar o evento.

### Telas

- Criar evento
- Criar mesas
- Definir layout
- Visualizar vendas

### DoD

- Organizador controla evento completo

## STEP 10 — Regras de Consistência

### Objetivo

Evitar bugs críticos de concorrência e estoque.

### Implementar

- Transações Prisma
- Lock de mesa na compra
- Validação de estoque

### Exemplo

```ts
await prisma.$transaction(async (tx) => {
  // validar
  // criar pedido
  // criar tickets
})
```

### DoD

- Sem duplicidade de compra
- Sem inconsistência de estoque

## STEP 11 — Infra (Docker)

### Objetivo

Rodar tudo isolado.

### Ações

- `docker-compose`
- `postgres`
- `backend`
- `frontend`

### DoD

- `docker-compose up` sobe tudo

## STEP 12 — Mock de Pagamento

### Objetivo

Simular produção.

### Ações

- Status:
  - `PENDING`
  - `PAID`
  - `FAILED`
- Endpoint: `POST /orders/:id/pay`

### DoD

- Pedido muda de estado corretamente

## Resultado Final (POC)

O sistema deve entregar:

- Compra de ingressos
- Compra de mesas
- Layout tipo cinema
- QR Code
- Dashboard organizador
- Regra de capacidade funcionando
