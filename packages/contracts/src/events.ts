import { z } from "zod";
import { cuidSchema, optionalTextSchema, positiveIntSchema } from "./common";

export const createEventSchema = z.object({
  name: z.string().trim().min(3),
  description: optionalTextSchema,
  startsAt: z.coerce.date(),
  totalCapacity: positiveIntSchema,
});

export const updateEventSchema = createEventSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "At least one field must be provided",
);

export const createTicketTypeSchema = z.object({
  name: z.string().trim().min(2),
  priceCents: z.coerce.number().int().min(0),
});

export const createZoneSchema = z.object({
  name: z.string().trim().min(2),
});

export const layoutItemSchema = z.object({
  type: z.enum(["TABLE", "ZONE"]),
  id: z.string().trim().min(1),
  x: z.coerce.number().int().min(0),
  y: z.coerce.number().int().min(0),
});

export const publishedLayoutElementSchema = z.object({
  id: z.string().trim().min(1),
  type: z.enum(["TABLE", "VIP_ZONE", "STAGE", "OBSTACLE", "DANCE_FLOOR", "RESTAURANT"]),
  label: z.string().trim().min(1),
  fontSize: z.coerce.number().int().min(8).max(64),
  seats: z.coerce.number().int().min(0),
  totalTickets: z.coerce.number().int().min(0).optional(),
  x: z.coerce.number().int().min(0),
  y: z.coerce.number().int().min(0),
  width: z.coerce.number().int().min(1),
  height: z.coerce.number().int().min(1),
  priceCents: z.coerce.number().int().min(0),
});

export const publishedLayoutSchema = z.object({
  eventName: z.string().trim().min(3),
  nameLayout: z.string().trim().min(2).optional(),
  totalCapacity: positiveIntSchema,
  elements: z.array(publishedLayoutElementSchema).min(1),
  publishedAt: z.string().datetime(),
});

export const updateLayoutSchema = z.array(layoutItemSchema).superRefine((items, ctx) => {
  const coordinates = new Set<string>();

  items.forEach((item, index) => {
    const key = `${item.x}:${item.y}`;

    if (coordinates.has(key)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Duplicated layout coordinate",
        path: [index],
      });
    }

    coordinates.add(key);
  });
});

export const eventResponseSchema = z.object({
  id: cuidSchema,
  name: z.string(),
  description: z.string().nullable(),
  startsAt: z.string(),
  totalCapacity: z.number().int(),
  availableCapacity: z.number().int(),
  layoutJson: z.unknown().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type CreateTicketTypeInput = z.infer<typeof createTicketTypeSchema>;
export type CreateZoneInput = z.infer<typeof createZoneSchema>;
export type LayoutItem = z.infer<typeof layoutItemSchema>;
export type PublishedLayout = z.infer<typeof publishedLayoutSchema>;
export type PublishedLayoutElement = z.infer<typeof publishedLayoutElementSchema>;
export type UpdateLayoutInput = z.infer<typeof updateLayoutSchema>;
