import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  FRONTEND_URL: z.string().url().default('http://localhost:3000'),
  BACKEND_URL: z.string().url().default('http://localhost:4000'),
  DATABASE_URL: z.preprocess((v) => (v === '' ? undefined : v), z.string().optional()),
  JWT_ACCESS_SECRET: z.preprocess((v) => (v === '' ? undefined : v), z.string().optional()),
  JWT_REFRESH_SECRET: z.preprocess((v) => (v === '' ? undefined : v), z.string().optional()),
  SMTP_HOST: z.preprocess((v) => (v === '' ? undefined : v), z.string().optional()),
  SMTP_PORT: z.preprocess((v) => (v === '' ? undefined : v), z.coerce.number().int().positive().optional()),
  SMTP_USER: z.preprocess((v) => (v === '' ? undefined : v), z.string().optional()),
  SMTP_PASS: z.preprocess((v) => (v === '' ? undefined : v), z.string().optional()),
  EMAIL_API_KEY: z.preprocess((v) => (v === '' ? undefined : v), z.string().optional()),
  EMAIL_FROM: z.preprocess((v) => (v === '' ? undefined : v), z.string().default('EcoLedger <no-reply@ecoledger.local>')),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
