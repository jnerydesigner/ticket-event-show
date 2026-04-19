import { Controller, Get, Param } from "@nestjs/common";
import { paramsIdSchema } from "@ticket-event-show/contracts";
import { ZodValidationPipe } from "@common/pipes/zod-validation.pipe";
import { PrismaService } from "@modules/prisma/prisma.service";

@Controller()
export class TicketsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("tickets/:id")
  async findTicket(@Param(new ZodValidationPipe(paramsIdSchema)) params: { id: string }) {
    return this.prisma.ticket.findUniqueOrThrow({
      where: { id: params.id },
    });
  }

  @Get("orders/:id/tickets")
  async findOrderTickets(@Param(new ZodValidationPipe(paramsIdSchema)) params: { id: string }) {
    return this.prisma.ticket.findMany({
      where: { orderId: params.id },
      orderBy: { createdAt: "asc" },
    });
  }
}
