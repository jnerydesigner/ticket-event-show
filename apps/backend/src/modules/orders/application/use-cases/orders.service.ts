import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { OrderItemType, OrderStatus, TableStatus } from "@prisma/client";
import { CreateOrderInput, PayOrderInput } from "@ticket-event-show/contracts";
import { EventCapacityService } from "@modules/capacity/domain/services/event-capacity.service";
import { PrismaService } from "@modules/prisma/prisma.service";
import { TicketGeneratorService } from "@modules/tickets/application/services/ticket-generator.service";

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly capacity: EventCapacityService,
    private readonly tickets: TicketGeneratorService,
  ) {}

  async create(input: CreateOrderInput) {
    return this.prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({
        where: { id: input.eventId },
        select: { id: true },
      });

      if (!event) {
        throw new NotFoundException("Event not found");
      }

      if (input.type === "UNIT_TICKET") {
        const ticketType = await tx.ticketType.findUnique({
          where: { id: input.ticketTypeId },
          select: { eventId: true },
        });

        if (!ticketType || ticketType.eventId !== input.eventId) {
          throw new BadRequestException("Ticket type does not belong to event");
        }

        const availableCapacity = await this.capacity.calculateAvailableCapacity(input.eventId, tx);

        if (input.quantity > availableCapacity) {
          throw new BadRequestException("Not enough available capacity");
        }

        return tx.order.create({
          data: {
            eventId: input.eventId,
            ticketTypeId: input.ticketTypeId,
            buyerName: input.buyerName,
            buyerEmail: input.buyerEmail,
            quantity: input.quantity,
            type: OrderItemType.UNIT_TICKET,
            status: OrderStatus.PENDING,
          },
        });
      }

      const updated = await tx.eventTable.updateMany({
        where: {
          id: input.tableId,
          eventId: input.eventId,
          status: TableStatus.AVAILABLE,
        },
        data: {
          status: TableStatus.RESERVED,
        },
      });

      if (updated.count !== 1) {
        throw new BadRequestException("Table is not available");
      }

      const table = await tx.eventTable.findUniqueOrThrow({
        where: { id: input.tableId },
        select: { seats: true },
      });

      return tx.order.create({
        data: {
          eventId: input.eventId,
          tableId: input.tableId,
          buyerName: input.buyerName,
          buyerEmail: input.buyerEmail,
          quantity: table.seats,
          type: OrderItemType.TABLE,
          status: OrderStatus.PENDING,
        },
      });
    });
  }

  async findById(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        tickets: true,
        table: true,
        ticketType: true,
      },
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    return order;
  }

  async pay(orderId: string, input: PayOrderInput) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { table: true, tickets: true },
      });

      if (!order) {
        throw new NotFoundException("Order not found");
      }

      if (order.status === OrderStatus.PAID) {
        return order;
      }

      if (order.status !== OrderStatus.PENDING) {
        throw new BadRequestException("Only pending orders can be paid");
      }

      if (!input.approved) {
        if (order.tableId) {
          await tx.eventTable.update({
            where: { id: order.tableId },
            data: { status: TableStatus.AVAILABLE },
          });
        }

        return tx.order.update({
          where: { id: orderId },
          data: { status: OrderStatus.FAILED },
          include: { tickets: true },
        });
      }

      if (order.type === OrderItemType.UNIT_TICKET) {
        const availableCapacity = await this.capacity.calculateAvailableCapacity(order.eventId, tx);

        if (order.quantity > availableCapacity) {
          throw new BadRequestException("Not enough available capacity");
        }

        await this.tickets.createManyTickets(tx, {
          eventId: order.eventId,
          orderId: order.id,
          ticketTypeId: order.ticketTypeId,
          quantity: order.quantity,
        });
      }

      if (order.type === OrderItemType.TABLE) {
        if (!order.tableId || !order.table) {
          throw new BadRequestException("Order table was not found");
        }

        if (order.table.status !== TableStatus.RESERVED) {
          throw new BadRequestException("Table is not reserved for this order");
        }

        await this.tickets.createManyTickets(tx, {
          eventId: order.eventId,
          orderId: order.id,
          tableId: order.tableId,
          quantity: order.table.seats,
        });

        await tx.eventTable.update({
          where: { id: order.tableId },
          data: { status: TableStatus.SOLD },
        });
      }

      await this.capacity.recalculateEventCapacity(order.eventId, tx);

      return tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.PAID },
        include: { tickets: true, table: true, ticketType: true },
      });
    });
  }
}
