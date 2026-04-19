import { Body, Controller, Delete, Get, Param, Post } from "@nestjs/common";
import {
  createTableSchema,
  eventParamsSchema,
  eventTableParamsSchema,
} from "@ticket-event-show/contracts";
import { ZodValidationPipe } from "@common/pipes/zod-validation.pipe";
import { TablesService } from "@modules/tables/application/use-cases/tables.service";

@Controller()
export class TablesController {
  constructor(private readonly tables: TablesService) {}

  @Post("events/:eventId/tables")
  create(
    @Param(new ZodValidationPipe(eventParamsSchema)) params: { eventId: string },
    @Body(new ZodValidationPipe(createTableSchema)) body: unknown,
  ) {
    return this.tables.create(params.eventId, body as never);
  }

  @Get("events/:eventId/tables")
  list(@Param(new ZodValidationPipe(eventParamsSchema)) params: { eventId: string }) {
    return this.tables.list(params.eventId);
  }

  @Delete("events/:eventId/tables/:tableId")
  remove(@Param(new ZodValidationPipe(eventTableParamsSchema)) params: { eventId: string; tableId: string }) {
    return this.tables.remove(params.eventId, params.tableId);
  }
}
