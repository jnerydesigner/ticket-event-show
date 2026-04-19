import { Module } from "@nestjs/common";
import { CapacityModule } from "@modules/capacity/capacity.module";
import { TablesService } from "@modules/tables/application/use-cases/tables.service";
import { TablesController } from "@modules/tables/presentation/controllers/tables.controller";

@Module({
  imports: [CapacityModule],
  controllers: [TablesController],
  providers: [TablesService],
  exports: [TablesService],
})
export class TablesModule {}
