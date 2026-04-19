import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import QRCode from "qrcode";
import { randomUUID } from "node:crypto";
import { PrismaService } from "@modules/prisma/prisma.service";

type Transaction = Prisma.TransactionClient | PrismaService;

@Injectable()
export class TicketGeneratorService {
  async createTicket(
    tx: Transaction,
    input: {
      eventId: string;
      orderId: string;
      ticketTypeId?: string | null;
      tableId?: string | null;
    },
  ) {
    const code = randomUUID();
    const qrCode = await QRCode.toDataURL(code);

    return tx.ticket.create({
      data: {
        eventId: input.eventId,
        orderId: input.orderId,
        ticketTypeId: input.ticketTypeId,
        tableId: input.tableId,
        code,
        qrCode,
      },
    });
  }

  async createManyTickets(
    tx: Transaction,
    input: {
      eventId: string;
      orderId: string;
      ticketTypeId?: string | null;
      tableId?: string | null;
      quantity: number;
    },
  ) {
    const tickets = [];

    for (let index = 0; index < input.quantity; index += 1) {
      tickets.push(await this.createTicket(tx, input));
    }

    return tickets;
  }
}
