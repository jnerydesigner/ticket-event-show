-- CreateEnum
CREATE TYPE "EventElementType" AS ENUM ('TABLE', 'VIP_ZONE', 'STAGE', 'OBSTACLE', 'DANCE_FLOOR', 'RESTAURANT');

-- CreateTable
CREATE TABLE "elements_events" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "elementId" TEXT NOT NULL,
    "type" "EventElementType" NOT NULL,
    "label" TEXT NOT NULL,
    "fontSize" INTEGER NOT NULL,
    "seats" INTEGER NOT NULL DEFAULT 0,
    "x" INTEGER NOT NULL,
    "y" INTEGER NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "priceCents" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "elements_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "elements_events_eventId_elementId_key" ON "elements_events"("eventId", "elementId");

-- CreateIndex
CREATE INDEX "elements_events_eventId_type_idx" ON "elements_events"("eventId", "type");

-- AddForeignKey
ALTER TABLE "elements_events" ADD CONSTRAINT "elements_events_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
