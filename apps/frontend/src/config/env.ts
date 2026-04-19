import { frontendEnvSchema } from "@ticket-event-show/contracts";

export const env = frontendEnvSchema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});
