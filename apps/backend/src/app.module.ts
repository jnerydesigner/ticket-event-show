import { Module } from "@nestjs/common";
import { CapacityModule } from "@modules/capacity/capacity.module";
import { EventsModule } from "@modules/events/events.module";
import { OrdersModule } from "@modules/orders/orders.module";
import { PrismaModule } from "@modules/prisma/prisma.module";
import { TablesModule } from "@modules/tables/tables.module";
import { TicketsModule } from "@modules/tickets/tickets.module";
import { HealthCheckModule } from "@modules/healthcheck/healthcheck.module";

@Module({
  imports: [
    PrismaModule,
    CapacityModule,
    EventsModule,
    TablesModule,
    OrdersModule,
    TicketsModule,
    HealthCheckModule,
  ],
})
export class AppModule {}
