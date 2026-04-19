import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { TableStatus } from "@prisma/client";
import { CreateTableInput } from "@ticket-event-show/contracts";
import { EventCapacityService } from "@modules/capacity/domain/services/event-capacity.service";
import { PrismaService } from "@modules/prisma/prisma.service";

@Injectable()
export class TablesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly capacity: EventCapacityService,
  ) {}

  async create(eventId: string, input: CreateTableInput) {
    return this.prisma.$transaction(async (tx) => {
      const zone = await tx.zone.findUnique({
        where: { id: input.zoneId },
        select: { eventId: true },
      });

      if (!zone || zone.eventId !== eventId) {
        throw new BadRequestException("Zone does not belong to event");
      }

      const availableCapacity = await this.capacity.calculateAvailableCapacity(eventId, tx);

      if (input.seats > availableCapacity) {
        throw new BadRequestException("Table seats exceed event available capacity");
      }

      const table = await tx.eventTable.create({
        data: {
          eventId,
          zoneId: input.zoneId,
          tableNumber: input.tableNumber,
          seats: input.seats,
          status: TableStatus.AVAILABLE,
        },
      });

      await this.capacity.recalculateEventCapacity(eventId, tx);

      return table;
    });
  }

  async list(eventId: string) {
    return this.prisma.eventTable.findMany({
      where: { eventId },
      include: { zone: true },
      orderBy: { tableNumber: "asc" },
    });
  }

  async remove(eventId: string, tableId: string) {
    return this.prisma.$transaction(async (tx) => {
      const table = await tx.eventTable.findUnique({
        where: { id: tableId },
      });

      if (!table || table.eventId !== eventId) {
        throw new NotFoundException("Table not found");
      }

      if (table.status !== TableStatus.AVAILABLE) {
        throw new BadRequestException("Only available tables can be deleted");
      }

      await tx.eventTable.delete({ where: { id: tableId } });
      await this.capacity.recalculateEventCapacity(eventId, tx);

      return { ok: true };
    });
  }
}
