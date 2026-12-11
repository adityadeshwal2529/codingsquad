import "dotenv/config";
import { z } from "zod";

// Server start hone se pehle saari env values check hoti hain.
// Kuch missing ya galat hua toh server start hi nahi hoga.
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(5000),
  MONGO_URI: z.string().min(1, "MONGO_URI is required"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  CLIENT_URL: z.string().url("CLIENT_URL must be a valid URL"),

  // Step 2 (Google login) mein required ho jayenge
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
    SERVER_URL: z.string().url().default("http://localhost:5000"),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  MAIL_FROM: z.string().optional(),
  GITHUB_TOKEN: z.string().optional(),
});
  SERVER_URL: z.string().url().default("http://localhost:5000");
  SMTP_HOST: z.string().optional();
  SMTP_PORT: z.coerce.number().optional();
  SMTP_USER: z.string().optional();
  SMTP_PASS: z.string().optional();
  MAIL_FROM: z.string().optional();
  GITHUB_TOKEN: z.string().optional();

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:");
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;