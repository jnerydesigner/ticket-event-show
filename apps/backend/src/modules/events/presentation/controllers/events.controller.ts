import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import {
  createEventSchema,
  createTicketTypeSchema,
  createZoneSchema,
  eventParamsSchema,
  paramsIdSchema,
  publishedLayoutSchema,
  updateEventSchema,
} from "@ticket-event-show/contracts";
import { ZodValidationPipe } from "@common/pipes/zod-validation.pipe";
import { EventsService } from "@modules/events/application/use-cases/events.service";

@Controller()
export class EventsController {
  constructor(private readonly events: EventsService) {}

  @Post("events")
  create(@Body(new ZodValidationPipe(createEventSchema)) body: unknown) {
    console.log(body);
    // return this.events.create(body as never);
  }

  @Get("events")
  list() {
    return this.events.list();
  }

  @Get("events/:id")
  findById(
    @Param(new ZodValidationPipe(paramsIdSchema)) params: { id: string },
  ) {
    return this.events.findById(params.id);
  }

  @Patch("events/:id")
  update(
    @Param(new ZodValidationPipe(paramsIdSchema)) params: { id: string },
    @Body(new ZodValidationPipe(updateEventSchema)) body: unknown,
  ) {
    return this.events.update(params.id, body as never);
  }

  @Delete("events/:id")
  remove(@Param(new ZodValidationPipe(paramsIdSchema)) params: { id: string }) {
    return this.events.remove(params.id);
  }

  @Post("events/:eventId/zones")
  createZone(
    @Param(new ZodValidationPipe(eventParamsSchema))
    params: { eventId: string },
    @Body(new ZodValidationPipe(createZoneSchema)) body: unknown,
  ) {
    return this.events.createZone(params.eventId, body as never);
  }

  @Get("events/:eventId/zones")
  listZones(
    @Param(new ZodValidationPipe(eventParamsSchema))
    params: {
      eventId: string;
    },
  ) {
    return this.events.listZones(params.eventId);
  }

  @Post("events/:eventId/ticket-types")
  createTicketType(
    @Param(new ZodValidationPipe(eventParamsSchema))
    params: { eventId: string },
    @Body(new ZodValidationPipe(createTicketTypeSchema)) body: unknown,
  ) {
    return this.events.createTicketType(params.eventId, body as never);
  }

  @Post("events/:eventId/layout")
  updateLayout(
    @Param(new ZodValidationPipe(eventParamsSchema))
    params: { eventId: string },
    @Body(new ZodValidationPipe(publishedLayoutSchema)) body: unknown,
  ) {
    return this.events.updateLayout(params.eventId, body as never);
  }

  @Get("events/:eventId/layout")
  getLayout(
    @Param(new ZodValidationPipe(eventParamsSchema))
    params: {
      eventId: string;
    },
  ) {
    return this.events.getLayout(params.eventId);
  }

  @Get("events/count")
  count() {
    return this.events.count();
  }
}
