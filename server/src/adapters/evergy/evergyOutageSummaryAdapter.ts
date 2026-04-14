import {
  EvergyOutageSummaryParseError,
  fetchEvergyOutageSummaryJson,
} from './evergyOutageSummaryClient.js';
import type {
  EvergyOutageSummary,
  KubraSummaryResponse,
  KubraSummaryTotal,
} from './evergyOutageSummaryTypes.js';

export async function fetchEvergyOutageSummary(): Promise<EvergyOutageSummary> {
  const response = await fetchEvergyOutageSummaryJson<KubraSummaryResponse>();

  return normalizeEvergyOutageSummary(response.data);
}

export function normalizeEvergyOutageSummary(payload: KubraSummaryResponse): EvergyOutageSummary {
  const summaryFileData = payload.summaryFileData;

  if (!summaryFileData) {
    throw new EvergyOutageSummaryParseError('Evergy outage summary payload is missing summaryFileData.');
  }

  const generatedAt = summaryFileData.date_generated;

  if (!generatedAt || Number.isNaN(Date.parse(generatedAt))) {
    throw new EvergyOutageSummaryParseError(
      'Evergy outage summary payload is missing a valid generated timestamp.',
    );
  }

  const total = getPrimarySummaryTotal(summaryFileData.totals);
  const pageMode = summaryFileData.page_mode;

  return {
    generatedAt,
    totalOutages: toFiniteNumber(total.total_outages, 'total_outages'),
    affectedCustomers: toFiniteNumber(total.total_cust_a?.val, 'total_cust_a.val'),
    affectedCustomerPercentage: toFiniteNumber(
      total.total_percent_cust_a?.val,
      'total_percent_cust_a.val',
    ),
    activeCustomerPercentage: toFiniteNumber(
      total.total_percent_cust_active?.val,
      'total_percent_cust_active.val',
    ),
    pageMode: normalizeOptionalString(pageMode?.mode) ?? 'UNKNOWN',
    redirectUrl: normalizeOptionalString(pageMode?.redirectURL),
    pausePublish: pageMode?.pausePublish ?? false,
  };
}

function getPrimarySummaryTotal(totals: KubraSummaryTotal[] | undefined): KubraSummaryTotal {
  if (!Array.isArray(totals) || totals.length === 0) {
    throw new EvergyOutageSummaryParseError('Evergy outage summary payload is missing totals data.');
  }

  const primaryTotal = totals[0];

  if (!primaryTotal || typeof primaryTotal !== 'object') {
    throw new EvergyOutageSummaryParseError('Evergy outage summary totals data is malformed.');
  }

  return primaryTotal;
}

function toFiniteNumber(value: unknown, fieldName: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new EvergyOutageSummaryParseError(
      `Evergy outage summary payload is missing a valid ${fieldName}.`,
    );
  }

  return value;
}

function normalizeOptionalString(value: string | undefined): string | undefined {
  const trimmed = value?.trim();

  return trimmed ? trimmed : undefined;
}
