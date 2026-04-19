import { Injectable } from "@nestjs/common";
import { Prisma, TicketStatus } from "@prisma/client";
import { PrismaService } from "@modules/prisma/prisma.service";

type Transaction = Prisma.TransactionClient | PrismaService;

@Injectable()
export class EventCapacityService {
  constructor(private readonly prisma: PrismaService) {}

  async calculateBlockedCapacity(eventId: string, tx: Transaction = this.prisma) {
    const result = await tx.eventTable.aggregate({
      where: { eventId },
      _sum: { seats: true },
    });

    return result._sum.seats ?? 0;
  }

  async calculateSoldUnitTickets(eventId: string, tx: Transaction = this.prisma) {
    return tx.ticket.count({
      where: {
        eventId,
        tableId: null,
        status: TicketStatus.ACTIVE,
      },
    });
  }

  async calculateAvailableCapacity(eventId: string, tx: Transaction = this.prisma) {
    const event = await tx.event.findUniqueOrThrow({
      where: { id: eventId },
      select: { totalCapacity: true },
    });
    const blockedCapacity = await this.calculateBlockedCapacity(eventId, tx);
    const soldUnitTickets = await this.calculateSoldUnitTickets(eventId, tx);

    return event.totalCapacity - blockedCapacity - soldUnitTickets;
  }

  async recalculateEventCapacity(eventId: string, tx: Transaction = this.prisma) {
    const availableCapacity = await this.calculateAvailableCapacity(eventId, tx);

    if (availableCapacity < 0) {
      throw new Error("Event capacity exceeded");
    }

    return tx.event.update({
      where: { id: eventId },
      data: { availableCapacity },
    });
  }
}
