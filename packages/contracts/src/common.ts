import { z } from "zod";

export const cuidSchema = z.string().min(1);

export const positiveIntSchema = z.coerce.number().int().positive();

export const optionalTextSchema = z
  .string()
  .trim()
  .transform((value) => (value.length === 0 ? undefined : value))
  .optional();

export const tableStatusSchema = z.enum(["AVAILABLE", "RESERVED", "SOLD"]);
export const orderStatusSchema = z.enum(["PENDING", "PAID", "FAILED", "CANCELLED"]);
export const ticketStatusSchema = z.enum(["ACTIVE", "USED", "CANCELLED"]);
export const orderItemTypeSchema = z.enum(["UNIT_TICKET", "TABLE"]);
export const userRoleSchema = z.enum(["BUYER", "ORGANIZER"]);

export const paramsIdSchema = z.object({
  id: cuidSchema,
});

export const eventParamsSchema = z.object({
  eventId: cuidSchema,
});

export const eventTableParamsSchema = z.object({
  eventId: cuidSchema,
  tableId: cuidSchema,
});
