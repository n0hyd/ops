import { INCLUDED_FMX_REQUEST_TYPE_IDS } from '../adapters/fmx/fmxMaintenanceConfig.js';
import type { FmxMaintenanceRequest } from '../adapters/fmx/fmxMaintenanceTypes.js';

const ACTIVE_WORKFLOW_STATUS = 'Active';
const OPEN_STATUS = 'Open';
export const DEFAULT_DISTRICT_TIME_ZONE = 'America/Chicago';

export interface LocalDayWindow {
  startDate: string;
  endDate: string;
  timeZone: string;
}

export function createLocalDayWindow(
  startDate: string,
  endDate = startDate,
  timeZone = DEFAULT_DISTRICT_TIME_ZONE,
): LocalDayWindow {
  return {
    startDate,
    endDate,
    timeZone,
  };
}

export function createLocalDayWindowForDate(
  date: Date,
  timeZone = DEFAULT_DISTRICT_TIME_ZONE,
): LocalDayWindow {
  const localDate = toLocalDateKeyFromDate(date, timeZone);

  return createLocalDayWindow(localDate, localDate, timeZone);
}

export function isInScopeMaintenanceRequest(
  request: FmxMaintenanceRequest,
  allowedRequestTypeIds: readonly number[] = INCLUDED_FMX_REQUEST_TYPE_IDS,
): boolean {
  return request.requestTypeID !== undefined && allowedRequestTypeIds.includes(request.requestTypeID);
}

export function isOperationallyOpenMaintenanceRequest(request: FmxMaintenanceRequest): boolean {
  const normalizedStatus = normalizeOptionalLabel(request.status ?? request.statusDetails?.name);

  if (normalizedStatus !== undefined) {
    return normalizedStatus === OPEN_STATUS.toLowerCase();
  }

  return normalizeOptionalLabel(request.workflowStatus) === ACTIVE_WORKFLOW_STATUS.toLowerCase();
}

export function isOverdueOpenMaintenanceRequest(
  request: FmxMaintenanceRequest,
  now = new Date(),
): boolean {
  if (!isOperationallyOpenMaintenanceRequest(request)) {
    return false;
  }

  const dueDate = parseDate(request.dueDate);

  return dueDate !== undefined && dueDate.getTime() < now.getTime();
}

export function wasMaintenanceRequestCreatedWithinLocalDayWindow(
  request: FmxMaintenanceRequest,
  window: LocalDayWindow,
): boolean {
  return isDateStringWithinLocalDayWindow(request.createdTimeUtc ?? request.createdDate, window);
}

export function wasMaintenanceRequestResolvedWithinLocalDayWindow(
  request: FmxMaintenanceRequest,
  window: LocalDayWindow,
): boolean {
  return isDateStringWithinLocalDayWindow(request.resolutionTimeUtc, window);
}

export function filterInScopeMaintenanceRequests(
  requests: FmxMaintenanceRequest[],
  allowedRequestTypeIds: readonly number[] = INCLUDED_FMX_REQUEST_TYPE_IDS,
): FmxMaintenanceRequest[] {
  return requests.filter((request) => isInScopeMaintenanceRequest(request, allowedRequestTypeIds));
}

export function filterOperationallyOpenMaintenanceRequests(
  requests: FmxMaintenanceRequest[],
): FmxMaintenanceRequest[] {
  return requests.filter(isOperationallyOpenMaintenanceRequest);
}

export function filterOverdueOpenMaintenanceRequests(
  requests: FmxMaintenanceRequest[],
  now = new Date(),
): FmxMaintenanceRequest[] {
  return requests.filter((request) => isOverdueOpenMaintenanceRequest(request, now));
}

export function filterMaintenanceRequestsCreatedWithinLocalDayWindow(
  requests: FmxMaintenanceRequest[],
  window: LocalDayWindow,
): FmxMaintenanceRequest[] {
  return requests.filter((request) => wasMaintenanceRequestCreatedWithinLocalDayWindow(request, window));
}

export function filterMaintenanceRequestsResolvedWithinLocalDayWindow(
  requests: FmxMaintenanceRequest[],
  window: LocalDayWindow,
): FmxMaintenanceRequest[] {
  return requests.filter((request) => wasMaintenanceRequestResolvedWithinLocalDayWindow(request, window));
}

export function getLocalDateString(date: Date, timeZone = DEFAULT_DISTRICT_TIME_ZONE): string {
  return toLocalDateKeyFromDate(date, timeZone);
}

function isDateStringWithinLocalDayWindow(
  value: string | undefined,
  window: LocalDayWindow,
): boolean {
  const localDateKey = toLocalDateKey(value, window.timeZone);

  if (!localDateKey) {
    return false;
  }

  return localDateKey >= window.startDate && localDateKey <= window.endDate;
}

function toLocalDateKey(value: string | undefined, timeZone: string): string | undefined {
  const date = parseDate(value);

  if (!date) {
    return undefined;
  }

  return toLocalDateKeyFromDate(date, timeZone);
}

function toLocalDateKeyFromDate(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function parseDate(value: string | undefined): Date | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = new Date(value);

  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function normalizeOptionalLabel(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();

  return normalized.length > 0 ? normalized : undefined;
}
