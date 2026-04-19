import { backendEnvSchema } from "@ticket-event-show/contracts";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { loadEnvFile } from "node:process";

const envFilePath = join(process.cwd(), ".env");

if (existsSync(envFilePath)) {
  loadEnvFile(envFilePath);
}

const parsedEnv = backendEnvSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const issues = parsedEnv.error.issues
    .map((issue) => `- ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  process.stderr.write(`Invalid backend environment variables:\n${issues}\n`);
  process.exit(1);
}

export const env = parsedEnv.data;
