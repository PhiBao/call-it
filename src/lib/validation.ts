import { z } from "zod";

export const EARLIEST_PLAYABLE_DATE = "2026-09-01";

export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD")
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, "date is not a real calendar day");

export const cardIdSchema = z.string().regex(/^[0-9a-f]{16}$/, "card id must be 16 hex chars");

export function isPlayableDate(date: string, now: Date = new Date()): boolean {
  if (!dateSchema.safeParse(date).success) return false;
  if (date < EARLIEST_PLAYABLE_DATE) return false;
  return date <= now.toISOString().slice(0, 10);
}
