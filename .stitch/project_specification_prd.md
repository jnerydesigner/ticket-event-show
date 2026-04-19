# Event Ticketing Platform MVP - Technical Specification

## 1. Overview
A web-based platform for event organizers to create and manage events with complex seating (grids, zones, tables) and for buyers to purchase tickets and receive QR-coded confirmations.

## 2. Core Personas
- **Buyer:** Browses events, selects tickets (visual table/seat selection), completes checkout, views tickets.
- **Organizer:** Creates events, defines visual layouts (grid-based), manages inventory, monitors sales.

## 3. Technical Stack
- **Frontend:** Next.js (App Router), Tailwind CSS, Lucide React (Icons).
- **Backend:** Node.js (NestJS), PostgreSQL, Prisma ORM.
- **Architecture:** Modular Monolith.

## 4. Key Business Logic: Table-Based Deduction
When an organizer creates a table with `N` seats, these `N` seats are "blocked" from the total event capacity. 
- `Available General = Total Capacity - Sum(Seats in Tables) - Sum(Reserved Zones) - Sold Tickets`

## 5. UI/UX Plan
- **Buyer Web (Responsive):** Mobile-first design for browsing and quick purchasing.
- **Organizer Dashboard (Desktop):** Information-dense layout with a grid-based layout editor.

## 6. Database Schema (Prisma)
The schema will include:
- `User` (Basic auth)
- `Event` (Name, date, capacity)
- `TicketType` (General, VIP, Table, etc.)
- `LayoutElement` (Grid position, type, seat count)
- `Order` & `Ticket` (Unique QR codes)
