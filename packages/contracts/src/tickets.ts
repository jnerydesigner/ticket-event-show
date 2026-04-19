import { z } from "zod";
import { cuidSchema, ticketStatusSchema } from "./common";

export const ticketResponseSchema = z.object({
  id: cuidSchema,
  eventId: cuidSchema,
  orderId: cuidSchema,
  ticketTypeId: cuidSchema.nullable(),
  tableId: cuidSchema.nullable(),
  code: z.string().uuid(),
  qrCode: z.string(),
  status: ticketStatusSchema,
  createdAt: z.string(),
});

export type TicketResponse = z.infer<typeof ticketResponseSchema>;
