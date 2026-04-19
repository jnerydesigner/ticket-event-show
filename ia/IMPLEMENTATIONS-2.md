# IMPLEMENTATION PLAN 2 - POC Ticket Event Show

## Objetivo

Sair de uma base vazia para uma POC funcional com:

- fluxo do comprador;
- dashboard do organizador;
- regra de capacidade por mesas;
- compra de ingresso unitario;
- compra de mesa com geracao de tickets;
- QR Code por ticket;
- ambiente dockerizado.

## Premissas Tecnicas

- Monolito modular em um unico repositorio.
- Frontend em Next.js.
- Backend em NestJS.
- Banco de dados PostgreSQL.
- ORM Prisma no backend.
- Regra de capacidade no dominio/backend, nunca no frontend.
- POC primeiro, refinamentos visuais depois.

## Estrutura Esperada

```txt
/
+-- apps
|   +-- frontend
|   |   +-- Next.js
|   +-- backend
|       +-- NestJS + Prisma
+-- infra
|   +-- docker-compose.yml
+-- ia
    +-- IMPLEMENTATIONS-2.md
```

---

## STEP 1 - Fundacao do Projeto

### Objetivo

Criar o esqueleto tecnico da aplicacao e garantir que todos os servicos basicos sobem.

### Acoes

- Criar estrutura de monolito modular:
  - `apps/frontend`
  - `apps/backend`
  - `infra`
- Criar aplicacao frontend com Next.js.
- Criar aplicacao backend com NestJS.
- Criar `infra/docker-compose.yml`.
- Subir servicos:
  - PostgreSQL;
  - backend;
  - frontend.
- Configurar variaveis de ambiente:
  - `DATABASE_URL`;
  - porta do backend `5556`;
  - porta do frontend `5557`.
- Configurar Prisma no backend:
  - instalar dependencias;
  - criar `prisma/schema.prisma`;
  - criar modulo/servico Prisma no NestJS.

### DoD

- Backend rodando em `http://localhost:5556`.
- Frontend rodando em `http://localhost:5557`.
- PostgreSQL acessivel pelo backend.
- Prisma consegue conectar no banco.

---

## STEP 2 - Modelagem do Dominio Core

### Objetivo

Criar as entidades que sustentam o sistema.

### Entidades Prisma

- `User`
- `Event`
- `TicketType`
- `Zone`
- `Table`
- `Order`
- `Ticket`

### Campos Criticos

Adicionar em `Event`:

- `totalCapacity`
- `availableCapacity`
- `layoutJson`

### Relacionamentos Minimos

- Um `Event` possui muitos `TicketType`.
- Um `Event` possui muitas `Zone`.
- Uma `Zone` possui muitas `Table`.
- Um `Event` possui muitas `Order`.
- Uma `Order` possui muitos `Ticket`.
- Um `Ticket` pertence a um `Event`.
- Um `Ticket` pode pertencer a um `TicketType`.
- Um `Ticket` pode pertencer a uma `Table`.
- Um `User` pode criar eventos como organizador.
- Um `User` pode criar pedidos como comprador.

### DoD

- Migrations aplicadas.
- CRUD basico de `Event` funcionando:
  - criar evento;
  - listar eventos;
  - buscar evento por ID;
  - atualizar evento;
  - remover evento, se nao houver vendas relacionadas.

---

## STEP 3 - Regra de Capacidade

### Objetivo

Implementar a regra de dominio para bloqueio de capacidade por mesas.

### Regra Principal

```txt
blockedCapacity = soma das cadeiras de todas as mesas do evento
availableCapacity = totalCapacity - blockedCapacity - ticketsUnitariosVendidos
```

> Ajuste aplicado: a formula original `totalCapacity - (tables * seatsPerTable)` funciona apenas quando todas as mesas possuem a mesma quantidade de cadeiras. Para a POC, a regra deve somar `seats` de cada mesa, porque cada mesa pode ter tamanho diferente.

### Servico

Criar `EventCapacityService`.

### Metodos

- `calculateBlockedCapacity(eventId)`
- `calculateSoldUnitTickets(eventId)`
- `calculateAvailableCapacity(eventId)`
- `recalculateEventCapacity(eventId)`

### Eventos que Disparam Recalculo

- Criar mesa.
- Deletar mesa.
- Vender ingresso unitario.
- Cancelar pedido, quando suportado.
- Vender mesa, se a mesa ainda nao estiver contabilizada como bloqueio ou se houver regra especifica de liberacao.

### Regras

- Criar mesa reduz `availableCapacity`.
- Deletar mesa aumenta `availableCapacity`, desde que a mesa nao esteja vendida.
- Sistema nao permite `availableCapacity` negativo.
- Sistema nao permite criar mesa se a quantidade de assentos ultrapassar a capacidade disponivel do evento.

### DoD

- Criar mesas reduz capacidade automaticamente.
- Deletar mesas disponiveis recalcula capacidade.
- Criar mesa acima da capacidade retorna erro.
- Nao existe overbooking.

---

## STEP 4 - Gestao de Mesas

### Objetivo

Permitir criacao e controle de mesas do evento.

### Endpoint

```http
POST /events/:id/tables
```

### Payload

```json
{
  "tableNumber": "T1",
  "seats": 4,
  "zoneId": "zone-id"
}
```

### Status da Mesa

- `AVAILABLE`
- `RESERVED`
- `SOLD`

### Regras

- Criar mesa recalcula capacidade.
- Mesa deve pertencer a uma zona do mesmo evento.
- `tableNumber` deve ser unico dentro do evento.
- Deletar mesa vendida deve ser bloqueado.
- Vender mesa gera `N` tickets, onde `N = seats`.

### DoD

- Mesas aparecem no banco.
- Capacidade do evento e recalculada corretamente.
- Nao e possivel criar mesa sem zona valida.
- Nao e possivel vender uma mesa ja vendida.

---

## STEP 5 - Layout do Evento em Grid

### Objetivo

Representar visualmente o evento de forma simples para a POC.

### Campo no Event

```txt
layoutJson Json?
```

### Estrutura Sugerida

```json
[
  { "type": "TABLE", "id": "T1", "x": 1, "y": 2 },
  { "type": "ZONE", "id": "Z1", "x": 3, "y": 4 }
]
```

### Endpoint

```http
POST /events/:id/layout
GET /events/:id/layout
```

### Estrategia

- Nao usar canvas neste momento.
- Usar grid simples no frontend.
- Validar minimamente:
  - `type`;
  - `id`;
  - `x`;
  - `y`;
  - coordenadas duplicadas.

### DoD

- Layout salvo no banco.
- Layout retornado via API.
- Frontend consegue renderizar grid basico com mesas e zonas.

---

## STEP 6 - Compra de Ingresso

### Objetivo

Implementar o fluxo principal de compra.

### Endpoint

```http
POST /orders
```

### Fluxo 1 - Ingresso Unitario

- Receber `eventId`, `ticketTypeId`, `quantity` e dados do comprador.
- Verificar disponibilidade.
- Criar pedido.
- Criar tickets.
- Reduzir ou recalcular `availableCapacity`.

### Fluxo 2 - Mesa

- Receber `eventId`, `tableId` e dados do comprador.
- Verificar se a mesa esta `AVAILABLE`.
- Criar pedido.
- Gerar `N` tickets, onde `N = seats`.
- Marcar mesa como `SOLD`.
- Manter consistencia da capacidade.

### Validacoes

- Impedir compra duplicada de mesa.
- Impedir compra sem estoque.
- Impedir compra de mesa de outro evento.
- Impedir quantidade menor ou igual a zero.

### DoD

- Pedido criado.
- Tickets gerados corretamente.
- Mesa vendida muda para `SOLD`.
- Compra sem disponibilidade retorna erro.

---

## STEP 7 - Geracao de QR Code

### Objetivo

Garantir que cada ingresso possa ser validado individualmente.

### Acoes

- Gerar UUID para cada ticket:

```txt
ticket.code = uuid()
```

- Gerar QR Code com a lib `qrcode`.
- Salvar o QR no ticket.

### Campos Sugeridos em Ticket

- `code`
- `qrCode`
- `status`

### Status do Ticket

- `ACTIVE`
- `USED`
- `CANCELLED`

### DoD

- Cada ticket possui `code` unico.
- Cada ticket possui QR Code unico.
- QR Code pode ser retornado pela API.
- QR Code pode ser exibido no frontend.

---

## STEP 8 - Frontend do Comprador

### Objetivo

Criar fluxo de compra completo para o usuario final.

### Telas

- Lista de eventos.
- Detalhe do evento.
- Selecao de ingresso:
  - ingresso normal;
  - mesa via layout/grid.
- Checkout.
- Tela de ingresso com QR Code.

### Regras de UI

- Mostrar capacidade disponivel.
- Mostrar mesas disponiveis, reservadas e vendidas com estados visuais diferentes.
- Bloquear clique em mesa vendida.
- Mostrar resumo da compra antes de confirmar.

### DoD

- Usuario consegue listar eventos.
- Usuario consegue selecionar ingresso unitario.
- Usuario consegue selecionar mesa disponivel.
- Usuario consegue finalizar compra.
- QR Code aparece na tela do ticket.

---

## STEP 9 - Dashboard do Organizador

### Objetivo

Permitir que o organizador controle o evento.

### Telas

- Criar evento.
- Editar evento.
- Criar zonas.
- Criar mesas.
- Definir layout.
- Visualizar vendas.
- Visualizar capacidade:
  - capacidade total;
  - capacidade bloqueada por mesas;
  - capacidade disponivel;
  - tickets vendidos.

### DoD

- Organizador cria evento.
- Organizador cria zonas e mesas.
- Organizador define layout.
- Organizador visualiza vendas.
- Organizador entende a capacidade do evento.

---

## STEP 10 - Regras de Consistencia

### Objetivo

Evitar bugs criticos de estoque, capacidade e venda duplicada.

### Acoes

- Usar transacoes Prisma nos fluxos de escrita sensiveis.
- Validar estoque dentro da transacao.
- Validar status da mesa dentro da transacao.
- Atualizar pedido, tickets, mesa e capacidade dentro da mesma transacao.

### Exemplo

```ts
await prisma.$transaction(async (tx) => {
  // validar evento
  // validar disponibilidade
  // criar pedido
  // criar tickets
  // atualizar mesa/capacidade
});
```

### Observacao Sobre Lock

Para POC, usar transacao Prisma e validacoes atomicas ja reduz bastante o risco. Se houver concorrencia real, considerar uma das abordagens:

- constraint unica para impedir venda duplicada de mesa;
- update condicional por status da mesa;
- isolamento de transacao adequado;
- lock explicito no PostgreSQL quando necessario.

### DoD

- Sem duplicidade de compra de mesa.
- Sem estoque negativo.
- Sem `availableCapacity` negativo.
- Falha no meio da compra nao deixa dados parciais inconsistentes.

---

## STEP 11 - Infra com Docker

### Objetivo

Rodar a POC inteira de forma isolada.

### Servicos

- `postgres`
- `backend`
- `frontend`

### Arquivo

```txt
infra/docker-compose.yml
```

### Regras

- Backend deve esperar o banco estar acessivel.
- Backend deve executar migrations ou ter comando documentado para isso.
- Frontend deve apontar para a URL do backend.

### DoD

- `docker-compose up` sobe banco, backend e frontend.
- Backend acessivel em `http://localhost:3333`.
- Frontend acessivel em `http://localhost:3000`.
- Banco persistente via volume Docker.

---

## STEP 12 - Mock de Pagamento

### Objetivo

Simular o ciclo minimo de pagamento sem integrar gateway real.

### Status do Pedido

- `PENDING`
- `PAID`
- `FAILED`
- `CANCELLED`

### Endpoint

```http
POST /orders/:id/pay
```

### Regras

- Pedido nasce como `PENDING`.
- Pagamento aprovado muda pedido para `PAID`.
- Pagamento recusado muda pedido para `FAILED`.
- Para POC, tickets podem ser criados no checkout ou apenas ao pagar.

### Decisao Recomendada para POC

Criar tickets somente quando o pedido for marcado como `PAID`.

Motivo:

- evita ticket ativo para pedido nao pago;
- aproxima melhor o fluxo real;
- facilita cancelamento de pedido pendente.

### DoD

- Pedido muda de estado corretamente.
- Pedido pago gera tickets, se ainda nao tiver gerado.
- Pedido recusado nao gera tickets ativos.
- Mesa nao pode ficar vendida se o pagamento falhar.

---

## Resultado Final da POC

Ao concluir os passos, o sistema deve entregar:

- compra de ingressos unitarios;
- compra de mesas;
- layout simples tipo cinema/mapa;
- QR Code por ticket;
- dashboard do organizador;
- regra de capacidade funcionando no backend;
- consistencia minima com Prisma transactions;
- ambiente executavel via Docker.

## Ordem Recomendada de Execucao

1. Fundacao tecnica.
2. Prisma e modelagem core.
3. CRUD de eventos.
4. Zonas e mesas.
5. Regra de capacidade.
6. Compra de ingresso unitario.
7. Compra de mesa.
8. QR Code.
9. Frontend comprador.
10. Dashboard organizador.
11. Consistencia transacional.
12. Docker completo.
13. Mock de pagamento.

## Observacoes de Implementacao

- A capacidade deve ser sempre calculada no backend.
- O frontend pode exibir a capacidade, mas nao deve decidir disponibilidade sozinho.
- A mesa deve ter status proprio porque sua venda e diferente de ingresso unitario.
- A venda de mesa deve gerar um ticket por cadeira.
- O `layoutJson` deve ser mantido simples na POC para evitar complexidade prematura.
- Regras de concorrencia devem ser consideradas desde a primeira versao do endpoint de compra.
