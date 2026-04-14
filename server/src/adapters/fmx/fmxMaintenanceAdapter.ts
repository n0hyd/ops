import { buildFmxModulePath } from './fmxConfig.js';
import { createFmxClient } from './fmxClient.js';
import type { FmxQueryParams } from './fmxClient.js';
import type {
  FmxMaintenanceRequestOptions,
  FmxMaintenanceRequestOptionsResult,
  FmxMaintenanceRequestQuery,
  FmxMaintenanceRequestsResult,
} from './fmxMaintenanceTypes.js';

const MAINTENANCE_REQUESTS_PATH = buildFmxModulePath('requests');
const MAINTENANCE_REQUEST_OPTIONS_PATH = buildFmxModulePath('requests/get-options');
const FMX_TOTAL_COUNT_HEADER = 'FMX-Total-Count';

export async function fetchMaintenanceRequestOptions(): Promise<FmxMaintenanceRequestOptionsResult> {
  const client = createFmxClient();
  const response = await client.get<FmxMaintenanceRequestOptions>(MAINTENANCE_REQUEST_OPTIONS_PATH);

  return {
    data: response.data,
    headers: response.headers,
    status: response.status,
  };
}

export async function fetchMaintenanceRequests(
  query: FmxMaintenanceRequestQuery = {},
): Promise<FmxMaintenanceRequestsResult> {
  const client = createFmxClient();
  const response = await client.get<unknown>(MAINTENANCE_REQUESTS_PATH, {
    query: toMaintenanceRequestQueryParams(query),
  });
  const totalCountHeader = response.headers.get(FMX_TOTAL_COUNT_HEADER);

  return {
    data: normalizeMaintenanceRequests(response.data),
    headers: response.headers,
    status: response.status,
    totalCount: toOptionalNumber(totalCountHeader),
  };
}

function toMaintenanceRequestQueryParams(query: FmxMaintenanceRequestQuery): FmxQueryParams {
  return {
    fromDate: query.fromDate,
    toDate: query.toDate,
    resolvedFromDate: query.resolvedFromDate,
    resolvedToDate: query.resolvedToDate,
    requestTypeIDs: query.requestTypeIDs,
    statuses: query.statuses,
    limit: query.limit,
    offset: query.offset,
    sort: query.sort,
  };
}

function normalizeMaintenanceRequests(data: unknown): FmxMaintenanceRequestsResult['data'] {
  if (Array.isArray(data)) {
    return data;
  }

  if (isRecord(data)) {
    const nestedRequests = data.items ?? data.requests ?? data.data ?? data.results;

    if (Array.isArray(nestedRequests)) {
      return nestedRequests;
    }
  }

  return [];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function toOptionalNumber(value: string | null): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : undefined;
}
