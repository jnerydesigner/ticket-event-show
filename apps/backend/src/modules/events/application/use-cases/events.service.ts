import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  CreateEventInput,
  CreateTicketTypeInput,
  CreateZoneInput,
  PublishedLayout,
  UpdateEventInput,
} from "@ticket-event-show/contracts";
import { EventCapacityService } from "@modules/capacity/domain/services/event-capacity.service";
import { PrismaService } from "@modules/prisma/prisma.service";

@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly capacity: EventCapacityService,
  ) {}

  async create(input: CreateEventInput) {
    return this.prisma.event.create({
      data: {
        name: input.name,
        description: input.description,
        startsAt: input.startsAt,
        totalCapacity: input.totalCapacity,
        availableCapacity: input.totalCapacity,
        ticketTypes: {
          create: {
            name: "Ingresso normal",
            priceCents: 0,
          },
        },
      },
      include: {
        ticketTypes: true,
        zones: true,
      },
    });
  }

  async list() {
    return this.prisma.event.findMany({
      orderBy: { startsAt: "asc" },
      include: {
        layouts: {
          include: {
            elements: true,
          },
        },
        ticketTypes: true,
        zones: true,
        tables: true,
      },
    });
  }

  async findById(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        layouts: {
          include: {
            elements: {
              orderBy: [{ y: "asc" }, { x: "asc" }],
            },
          },
        },
        ticketTypes: true,
        zones: true,
        tables: {
          orderBy: { tableNumber: "asc" },
        },
      },
    });

    if (!event) {
      throw new NotFoundException("Event not found");
    }

    return event;
  }

  async update(id: string, input: UpdateEventInput) {
    await this.findById(id);

    const event = await this.prisma.event.update({
      where: { id },
      data: {
        ...input,
        startsAt: input.startsAt,
      },
    });

    return this.capacity.recalculateEventCapacity(event.id);
  }

  async remove(id: string) {
    const orders = await this.prisma.order.count({ where: { eventId: id } });

    if (orders > 0) {
      throw new BadRequestException("Cannot delete event with orders");
    }

    await this.prisma.event.delete({ where: { id } });

    return { ok: true };
  }

  async createZone(eventId: string, input: CreateZoneInput) {
    await this.findById(eventId);

    return this.prisma.zone.create({
      data: {
        eventId,
        name: input.name,
      },
    });
  }

  async listZones(eventId: string) {
    await this.findById(eventId);

    return this.prisma.zone.findMany({
      where: { eventId },
      orderBy: { name: "asc" },
    });
  }

  async createTicketType(eventId: string, input: CreateTicketTypeInput) {
    await this.findById(eventId);

    return this.prisma.ticketType.create({
      data: {
        eventId,
        name: input.name,
        priceCents: input.priceCents,
      },
    });
  }

  async updateLayout(eventId: string, layout: PublishedLayout) {
    await this.findById(eventId);

    const nameLayout = (layout.nameLayout ?? layout.eventName).trim();
    const normalizedLayout: PublishedLayout = {
      ...layout,
      nameLayout,
    };

    return this.prisma.$transaction(async (tx) => {
      const matchingLayout = await tx.layoutEvents.findUnique({
        where: {
          eventId_nameLayout: {
            eventId,
            nameLayout,
          },
        },
      });
      const existingLayout =
        matchingLayout ??
        (await tx.layoutEvents.findFirst({
          where: { eventId },
          orderBy: { createdAt: "asc" },
        }));
      const layoutRecord = existingLayout
        ? await tx.layoutEvents.update({
            where: { id: existingLayout.id },
            data: { nameLayout },
          })
        : await tx.layoutEvents.create({
            data: {
              eventId,
              nameLayout,
            },
          });
      const elementIds = layout.elements.map((element) => element.id);

      await tx.elementsEvents.deleteMany({
        where: {
          layoutId: layoutRecord.id,
          elementId: { notIn: elementIds },
        },
      });

      await Promise.all(
        layout.elements.map((element) =>
          tx.elementsEvents.upsert({
            where: {
              layoutId_elementId: {
                elementId: element.id,
                layoutId: layoutRecord.id,
              },
            },
            create: {
              elementId: element.id,
              fontSize: element.fontSize,
              height: element.height,
              label: element.label,
              layoutId: layoutRecord.id,
              priceCents: element.priceCents,
              totalTickets: element.totalTickets ?? element.seats,
              type: element.type,
              width: element.width,
              x: element.x,
              y: element.y,
            },
            update: {
              fontSize: element.fontSize,
              height: element.height,
              label: element.label,
              priceCents: element.priceCents,
              totalTickets: element.totalTickets ?? element.seats,
              type: element.type,
              width: element.width,
              x: element.x,
              y: element.y,
            },
          }),
        ),
      );

      return tx.event.update({
        where: { id: eventId },
        data: {
          layoutJson: normalizedLayout,
          name: normalizedLayout.eventName,
          totalCapacity: normalizedLayout.totalCapacity,
        },
        select: {
          layouts: {
            include: {
              elements: {
                orderBy: [{ y: "asc" }, { x: "asc" }],
              },
            },
          },
          id: true,
          layoutJson: true,
        },
      });
    });
  }

  async getLayout(eventId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true, layoutJson: true },
    });

    if (!event) {
      throw new NotFoundException("Event not found");
    }

    return event;
  }

  async count() {
    return this.prisma.event.count();
  }
}
