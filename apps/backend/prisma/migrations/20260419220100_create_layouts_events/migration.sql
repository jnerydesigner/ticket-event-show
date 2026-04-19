-- CreateTable
CREATE TABLE "layouts_events" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "nameLayout" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "layouts_events_pkey" PRIMARY KEY ("id")
);

-- Create one default layout for events that already have layout elements.
INSERT INTO "layouts_events" ("id", "eventId", "nameLayout", "createdAt", "updatedAt")
SELECT
    concat('layout_', "eventId"),
    "eventId",
    'Layout Padrao',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "elements_events"
GROUP BY "eventId"
ON CONFLICT DO NOTHING;

-- AlterTable
ALTER TABLE "elements_events" ADD COLUMN "layoutId" TEXT;
ALTER TABLE "elements_events" ADD COLUMN "totalTickets" INTEGER NOT NULL DEFAULT 0;

-- Backfill layout relation and ticket count.
UPDATE "elements_events"
SET
    "layoutId" = concat('layout_', "eventId"),
    "totalTickets" = "seats"
WHERE "layoutId" IS NULL;

-- Drop old constraints/indexes before removing event-level ownership.
DROP INDEX IF EXISTS "elements_events_eventId_elementId_key";
DROP INDEX IF EXISTS "elements_events_eventId_type_idx";
ALTER TABLE "elements_events" DROP CONSTRAINT IF EXISTS "elements_events_eventId_fkey";

-- AlterTable
ALTER TABLE "elements_events" ALTER COLUMN "layoutId" SET NOT NULL;
ALTER TABLE "elements_events" DROP COLUMN "eventId";
ALTER TABLE "elements_events" DROP COLUMN "seats";

-- CreateIndex
CREATE UNIQUE INDEX "layouts_events_eventId_nameLayout_key" ON "layouts_events"("eventId", "nameLayout");
CREATE UNIQUE INDEX "elements_events_layoutId_elementId_key" ON "elements_events"("layoutId", "elementId");
CREATE INDEX "elements_events_layoutId_type_idx" ON "elements_events"("layoutId", "type");

-- AddForeignKey
ALTER TABLE "layouts_events" ADD CONSTRAINT "layouts_events_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "elements_events" ADD CONSTRAINT "elements_events_layoutId_fkey" FOREIGN KEY ("layoutId") REFERENCES "layouts_events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
