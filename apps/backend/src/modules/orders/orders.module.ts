import { Module } from "@nestjs/common";
import { CapacityModule } from "@modules/capacity/capacity.module";
import { OrdersService } from "@modules/orders/application/use-cases/orders.service";
import { OrdersController } from "@modules/orders/presentation/controllers/orders.controller";
import { TicketGeneratorService } from "@modules/tickets/application/services/ticket-generator.service";

@Module({
  imports: [CapacityModule],
  controllers: [OrdersController],
  providers: [OrdersService, TicketGeneratorService],
})
export class OrdersModule {}
