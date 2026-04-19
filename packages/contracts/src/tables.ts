import { z } from "zod";
import { cuidSchema, positiveIntSchema, tableStatusSchema } from "./common";

export const createTableSchema = z.object({
  tableNumber: z.string().trim().min(1),
  seats: positiveIntSchema,
  zoneId: cuidSchema,
});

export const tableResponseSchema = z.object({
  id: cuidSchema,
  eventId: cuidSchema,
  zoneId: cuidSchema,
  tableNumber: z.string(),
  seats: z.number().int().positive(),
  status: tableStatusSchema,
});

export type CreateTableInput = z.infer<typeof createTableSchema>;
