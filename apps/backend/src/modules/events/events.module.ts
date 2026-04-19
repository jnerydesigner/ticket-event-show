import { Module } from "@nestjs/common";
import { CapacityModule } from "@modules/capacity/capacity.module";
import { EventsService } from "@modules/events/application/use-cases/events.service";
import { EventsController } from "@modules/events/presentation/controllers/events.controller";

@Module({
  imports: [CapacityModule],
  controllers: [EventsController],
  providers: [EventsService],
  exports: [EventsService],
})
export class EventsModule {}
