import { Module } from "@nestjs/common";
import { EventCapacityService } from "./domain/services/event-capacity.service";

@Module({
  providers: [EventCapacityService],
  exports: [EventCapacityService],
})
export class CapacityModule {}
