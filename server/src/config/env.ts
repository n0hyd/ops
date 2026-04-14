import { config } from 'dotenv';

config();

function toOptionalString(value: string | undefined): string | undefined {
  const trimmed = value?.trim();

  return trimmed ? trimmed : undefined;
}

function toNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : fallback;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: toNumber(process.env.PORT, 3001),
  fmx: {
    baseUrl: toOptionalString(process.env.FMX_BASE_URL),
    apiEmail: toOptionalString(process.env.FMX_API_EMAIL),
    apiPassword: toOptionalString(process.env.FMX_API_PASSWORD),
    module: toOptionalString(process.env.FMX_MODULE) ?? 'maintenance',
  },
  evergy: {
    summaryUrl:
      toOptionalString(process.env.EVERGY_SUMMARY_URL) ??
      'https://kubra.io/data/3d1a7a65-b9e5-4f05-9dfb-546522588745/public/summary-1/data.json',
  },
};
