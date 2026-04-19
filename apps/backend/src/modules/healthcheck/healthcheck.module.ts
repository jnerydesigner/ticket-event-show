import { HealthcheckService } from "./healthcheck.service";
import { Module } from "@nestjs/common";
import { HealthcheckController } from "./healthcheck.controller";

@Module({
  controllers: [HealthcheckController],
  providers: [HealthcheckService],
})
export class HealthCheckModule {}
