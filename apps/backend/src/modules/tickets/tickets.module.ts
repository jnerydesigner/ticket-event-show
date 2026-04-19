import { Module } from "@nestjs/common";
import { TicketGeneratorService } from "@modules/tickets/application/services/ticket-generator.service";
import { TicketsController } from "@modules/tickets/presentation/controllers/tickets.controller";

@Module({
  controllers: [TicketsController],
  providers: [TicketGeneratorService],
  exports: [TicketGeneratorService],
})
export class TicketsModule {}
