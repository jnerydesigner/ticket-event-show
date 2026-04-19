ALTER TABLE "users" RENAME COLUMN "email" TO "email_address";
ALTER TABLE "users" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "users" RENAME COLUMN "updatedAt" TO "updated_at";

ALTER TABLE "events" RENAME COLUMN "startsAt" TO "starts_at";
ALTER TABLE "events" RENAME COLUMN "totalCapacity" TO "total_capacity";
ALTER TABLE "events" RENAME COLUMN "availableCapacity" TO "available_capacity";
ALTER TABLE "events" RENAME COLUMN "layoutJson" TO "layout_json";
ALTER TABLE "events" RENAME COLUMN "organizerId" TO "organizer_id";
ALTER TABLE "events" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "events" RENAME COLUMN "updatedAt" TO "updated_at";

ALTER TABLE "ticket_types" RENAME COLUMN "eventId" TO "event_id";
ALTER TABLE "ticket_types" RENAME COLUMN "priceCents" TO "price_cents";
ALTER TABLE "ticket_types" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "ticket_types" RENAME COLUMN "updatedAt" TO "updated_at";

ALTER TABLE "zones" RENAME COLUMN "eventId" TO "event_id";
ALTER TABLE "zones" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "zones" RENAME COLUMN "updatedAt" TO "updated_at";

ALTER TABLE "tables_events" RENAME COLUMN "eventId" TO "event_id";
ALTER TABLE "tables_events" RENAME COLUMN "zoneId" TO "zone_id";
ALTER TABLE "tables_events" RENAME COLUMN "tableNumber" TO "table_number";
ALTER TABLE "tables_events" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "tables_events" RENAME COLUMN "updatedAt" TO "updated_at";

ALTER TABLE "layouts_events" RENAME COLUMN "eventId" TO "event_id";
ALTER TABLE "layouts_events" RENAME COLUMN "nameLayout" TO "name_layout";
ALTER TABLE "layouts_events" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "layouts_events" RENAME COLUMN "updatedAt" TO "updated_at";

ALTER TABLE "elements_events" RENAME COLUMN "layoutId" TO "layout_id";
ALTER TABLE "elements_events" RENAME COLUMN "elementId" TO "element_id";
ALTER TABLE "elements_events" RENAME COLUMN "fontSize" TO "font_size";
ALTER TABLE "elements_events" RENAME COLUMN "totalTickets" TO "total_tickets";
ALTER TABLE "elements_events" RENAME COLUMN "priceCents" TO "price_cents";
ALTER TABLE "elements_events" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "elements_events" RENAME COLUMN "updatedAt" TO "updated_at";

ALTER TABLE "orders" RENAME COLUMN "eventId" TO "event_id";
ALTER TABLE "orders" RENAME COLUMN "buyerId" TO "buyer_id";
ALTER TABLE "orders" RENAME COLUMN "buyerName" TO "buyer_name";
ALTER TABLE "orders" RENAME COLUMN "buyerEmail" TO "buyer_email";
ALTER TABLE "orders" RENAME COLUMN "ticketTypeId" TO "ticket_type_id";
ALTER TABLE "orders" RENAME COLUMN "tableId" TO "table_id";
ALTER TABLE "orders" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "orders" RENAME COLUMN "updatedAt" TO "updated_at";

ALTER TABLE "tickets" RENAME COLUMN "eventId" TO "event_id";
ALTER TABLE "tickets" RENAME COLUMN "orderId" TO "order_id";
ALTER TABLE "tickets" RENAME COLUMN "ticketTypeId" TO "ticket_type_id";
ALTER TABLE "tickets" RENAME COLUMN "tableId" TO "table_id";
ALTER TABLE "tickets" RENAME COLUMN "qrCode" TO "qr_code";
ALTER TABLE "tickets" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "tickets" RENAME COLUMN "updatedAt" TO "updated_at";
