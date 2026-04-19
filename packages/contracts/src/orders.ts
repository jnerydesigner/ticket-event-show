import { z } from "zod";
import { cuidSchema, orderItemTypeSchema, orderStatusSchema, positiveIntSchema } from "./common";

export const createOrderSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("UNIT_TICKET"),
    eventId: cuidSchema,
    ticketTypeId: cuidSchema,
    quantity: positiveIntSchema,
    buyerName: z.string().trim().min(2),
    buyerEmail: z.string().trim().email(),
  }),
  z.object({
    type: z.literal("TABLE"),
    eventId: cuidSchema,
    tableId: cuidSchema,
    buyerName: z.string().trim().min(2),
    buyerEmail: z.string().trim().email(),
  }),
]);

export const payOrderSchema = z.object({
  approved: z.boolean().default(true),
});

export const orderResponseSchema = z.object({
  id: cuidSchema,
  eventId: cuidSchema,
  status: orderStatusSchema,
  type: orderItemTypeSchema,
  quantity: z.number().int(),
  tableId: cuidSchema.nullable(),
  ticketTypeId: cuidSchema.nullable(),
  buyerName: z.string(),
  buyerEmail: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type PayOrderInput = z.infer<typeof payOrderSchema>;
