import { z } from "zod";

export const SessionSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Session = z.infer<typeof SessionSchema>;
