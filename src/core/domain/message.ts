import { z } from "zod";
import { DomainError } from "./errors";

export const MessageRoleSchema = z.enum(["user", "assistant", "system"]);
export type MessageRole = z.infer<typeof MessageRoleSchema>;

export const MessageSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  role: MessageRoleSchema,
  content: z.string().min(1),
  createdAt: z.date(),
});

export type Message = z.infer<typeof MessageSchema>;

export function assertMessageContent(content: string) {
  if (!content || content.trim().length === 0) throw new DomainError("Message content cannot be empty.");
}
