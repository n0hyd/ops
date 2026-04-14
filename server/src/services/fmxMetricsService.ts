import {
  fetchMaintenanceRequestOptions,
  fetchMaintenanceRequests,
  INCLUDED_FMX_REQUEST_TYPE_IDS,
} from '../adapters/fmx/index.js';
import type { FmxMaintenanceRequest } from '../adapters/fmx/index.js';
import type { DashboardBuildingWorkOrder, DashboardKpis } from '../types/dashboard.js';
import {
  createLocalDayWindowForDate,
  DEFAULT_DISTRICT_TIME_ZONE,
  filterMaintenanceRequestsCreatedWithinLocalDayWindow,
  filterOverdueOpenMaintenanceRequests,
} from './fmxMaintenanceNormalization.js';

const FMX_PAGE_SIZE = 200;
const HIGH_PRIORITY_LABELS = new Set(['high', 'urgent', 'emergency', 'critical']);
const BUILDING_DEFINITIONS = [
  { name: 'Cooper', aliases: ['cooper'], ids: [211021] },
  { name: 'Derby Hills', aliases: ['derby hills', 'derby hllls'], ids: [211023] },
  { name: 'El Paso', aliases: ['el paso'], ids: [211026] },
  { name: 'Oaklawn', aliases: ['oaklawn'], ids: [211028] },
  { name: 'Park Hill', aliases: ['park hill'], ids: [211029] },
  { name: 'Stone Creek', aliases: ['stone creek'], ids: [210758] },
  { name: 'Swaney', aliases: ['swaney'], ids: [211030] },
  { name: 'Tanglewood', aliases: ['tanglewood'], ids: [211031] },
  { name: 'Wineteer', aliases: ['wineteer'], ids: [211032] },
  { name: 'DMS', aliases: ['dms', 'derby middle school'], ids: [211024] },
  { name: 'DNMS', aliases: ['dnms', 'derby north middle school'], ids: [211025] },
  { name: 'DHS', aliases: ['dhs', 'derby high school'], ids: [211022] },
  { name: 'Admin', aliases: ['admin', 'administration', 'district office', 'administrative center'], ids: [211018] },
  { name: 'Kitchen', aliases: ['kitchen', 'central kitchen'], ids: [211020] },
  { name: 'Transportation', aliases: ['transportation', 'service center'], ids: [211017] },
  { name: 'Boys & Girls Club', aliases: ['boys and girls club'], ids: [211010] },
  { name: 'Carlton', aliases: ['carlton', 'carlton/pat', 'carlton pat'], ids: [211019] },
  { name: 'ESC', aliases: ['esc', 'educational support center'], ids: [211012] },
  { name: 'Grace Med', aliases: ['grace med'], ids: [211013] },
  { name: 'Operations', aliases: ['operations', 'maintenance/operations', 'maintenance operations'], ids: [211027] },
  { name: 'Panther Stadium', aliases: ['panther stadium'], ids: [211016] },
] as const;
const BUILDING_ORDER = [
  'Cooper',
  'Derby Hills',
  'El Paso',
  'Oaklawn',
  'Park Hill',
  'Stone Creek',
  'Swaney',
  'Tanglewood',
  'Wineteer',
  'DMS',
  'DNMS',
  'DHS',
  'Admin',
  'Kitchen',
  'Transportation',
  'Boys & Girls Club',
  'Carlton',
  'ESC',
  'Grace Med',
  'Operations',
  'Panther Stadium',
] as const;
const SCHOOL_BUILDINGS = new Set<CountedBuildingName>([
  'Cooper',
  'Derby Hills',
  'El Paso',
  'Oaklawn',
  'Park Hill',
  'Stone Creek',
  'Swaney',
  'Tanglewood',
  'Wineteer',
  'DMS',
  'DNMS',
  'DHS',
]);
type CountedBuildingName = (typeof BUILDING_DEFINITIONS)[number]['name'];

export interface LiveMaintenanceDashboardSnapshot {
  kpis: DashboardKpis;
  buildingWorkOrders: DashboardBuildingWorkOrder[];
  topSchoolWorkOrders: DashboardBuildingWorkOrder[];
}

export async function getLiveMaintenanceDashboardSnapshot(
  now = new Date(),
): Promise<LiveMaintenanceDashboardSnapshot> {
  const todayWindow = createLocalDayWindowForDate(now, DEFAULT_DISTRICT_TIME_ZONE);
  const buildingLookupPromise = fetchBuildingLookup();
  const openWorkOrdersPromise = fetchOpenWorkOrderCount();
  const openRequestsPromise = fetchAllInScopeMaintenanceRequests({
    statuses: ['Open'],
  });
  const newTodayRequestsPromise = fetchAllInScopeMaintenanceRequests({
    fromDate: todayWindow.startDate,
    toDate: todayWindow.endDate,
  });
  const closedTodayCountPromise = fetchClosedTodayCount(todayWindow.startDate, todayWindow.endDate);

  const [buildingLookup, openWorkOrders, openRequests, newTodayRequests, closedToday] = await Promise.all([
    buildingLookupPromise,
    openWorkOrdersPromise,
    openRequestsPromise,
    newTodayRequestsPromise,
    closedTodayCountPromise,
  ]);

  // FMX tenant behavior: requests returned by statuses=Open may carry workflow/status labels
  // like "Pending resolution". Treat the FMX-filtered result set as the source of truth.
  const operationallyOpenRequests = openRequests;
  const overdueOpenRequests = filterOverdueOpenMaintenanceRequests(operationallyOpenRequests, now);
  const highPriorityOpenRequests = operationallyOpenRequests.filter(isHighPriorityOpenMaintenanceRequest);
  const newToday = filterMaintenanceRequestsCreatedWithinLocalDayWindow(newTodayRequests, todayWindow).length;

  return {
    kpis: {
      openWorkOrders,
      newToday,
      closedToday,
      overdueOpen: overdueOpenRequests.length,
      highPriorityOpen: highPriorityOpenRequests.length,
    },
    buildingWorkOrders: buildBuildingWorkOrders(operationallyOpenRequests, buildingLookup),
    topSchoolWorkOrders: buildTopSchoolWorkOrders(operationallyOpenRequests, buildingLookup),
  };
}

function isHighPriorityOpenMaintenanceRequest(request: FmxMaintenanceRequest): boolean {
  const priorityLabel = getPriorityLabel(request);

  return priorityLabel !== undefined && HIGH_PRIORITY_LABELS.has(normalizePriorityLabel(priorityLabel));
}

function getPriorityLabel(request: FmxMaintenanceRequest): string | undefined {
  if (typeof request.priority === 'string' && request.priority.trim()) {
    return request.priority;
  }

  if (typeof request.priorityDetails?.name === 'string' && request.priorityDetails.name.trim()) {
    return request.priorityDetails.name;
  }

  return undefined;
}

function normalizePriorityLabel(value: string): string {
  return value.trim().toLowerCase();
}

async function fetchOpenWorkOrderCount(): Promise<number> {
  // Tenant-specific FMX behavior: the UI's "Open" count matches statuses=Open,
  // while workflowStatus alone overstates open records for this tenant.
  const response = await fetchMaintenanceRequests({
    requestTypeIDs: INCLUDED_FMX_REQUEST_TYPE_IDS,
    statuses: ['Open'],
    limit: 1,
    offset: 0,
  });

  return response.totalCount ?? response.data.length;
}

async function fetchClosedTodayCount(startDate: string, endDate: string): Promise<number> {
  const response = await fetchMaintenanceRequests({
    resolvedFromDate: startDate,
    resolvedToDate: endDate,
    requestTypeIDs: INCLUDED_FMX_REQUEST_TYPE_IDS,
    limit: 1,
    offset: 0,
  });

  return response.totalCount ?? response.data.length;
}

async function fetchAllInScopeMaintenanceRequests(
  query: { fromDate?: string; toDate?: string; statuses?: Array<number | string> } = {},
): Promise<FmxMaintenanceRequest[]> {
  const firstPage = await fetchMaintenanceRequests({
    ...query,
    requestTypeIDs: INCLUDED_FMX_REQUEST_TYPE_IDS,
    limit: FMX_PAGE_SIZE,
    offset: 0,
  });
  const totalCount = firstPage.totalCount ?? firstPage.data.length;
  const totalPages = Math.ceil(totalCount / FMX_PAGE_SIZE);

  if (totalPages <= 1) {
    return firstPage.data;
  }

  const remainingPagePromises: Array<Promise<FmxMaintenanceRequest[]>> = [];

  for (let pageIndex = 1; pageIndex < totalPages; pageIndex += 1) {
    remainingPagePromises.push(
      fetchMaintenanceRequests({
        ...query,
        requestTypeIDs: INCLUDED_FMX_REQUEST_TYPE_IDS,
        limit: FMX_PAGE_SIZE,
        offset: pageIndex * FMX_PAGE_SIZE,
      }).then((response) => response.data),
    );
  }

  const remainingPages = await Promise.all(remainingPagePromises);
  return [firstPage.data, ...remainingPages].flat();
}

function buildBuildingWorkOrders(
  requests: FmxMaintenanceRequest[],
  buildingLookup: Map<number, CountedBuildingName>,
): DashboardBuildingWorkOrder[] {
  const counts = new Map<string, number>();

  for (const request of requests) {
    const building = getCanonicalBuildingName(request, buildingLookup);

    if (!building) {
      continue;
    }

    counts.set(building, (counts.get(building) ?? 0) + 1);
  }

  return BUILDING_ORDER.map((building) => ({
    building,
    openWorkOrders: counts.get(building) ?? 0,
  }));
}

function buildTopSchoolWorkOrders(
  requests: FmxMaintenanceRequest[],
  buildingLookup: Map<number, CountedBuildingName>,
  limit = 3,
): DashboardBuildingWorkOrder[] {
  const counts = new Map<CountedBuildingName, number>();

  for (const request of requests) {
    const building = getCanonicalBuildingName(request, buildingLookup);

    if (!building || !SCHOOL_BUILDINGS.has(building)) {
      continue;
    }

    counts.set(building, (counts.get(building) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([building, openWorkOrders]) => ({ building, openWorkOrders }))
    .sort((left, right) => {
      const rightCount = Number(right.openWorkOrders);
      const leftCount = Number(left.openWorkOrders);

      if (rightCount !== leftCount) {
        return rightCount - leftCount;
      }

      return left.building.localeCompare(right.building);
    })
    .slice(0, limit);
}

function getCanonicalBuildingName(
  request: FmxMaintenanceRequest,
  buildingLookup: Map<number, CountedBuildingName>,
): CountedBuildingName | undefined {
  const buildingId = getBuildingId(request);

  if (buildingId !== undefined) {
    const buildingById = buildingLookup.get(buildingId);

    if (buildingById) {
      return buildingById;
    }
  }

  const candidates = getBuildingCandidates(request);

  for (const candidate of candidates) {
    const normalized = normalizeBuildingLabel(candidate);

    if (!normalized) {
      continue;
    }

    for (const building of BUILDING_DEFINITIONS) {
      if (building.aliases.some((alias) => matchesBuildingAlias(normalized, alias))) {
        return building.name;
      }
    }
  }

  return undefined;
}

async function fetchBuildingLookup(): Promise<Map<number, CountedBuildingName>> {
  const lookup = new Map<number, CountedBuildingName>();

  for (const building of BUILDING_DEFINITIONS) {
    for (const id of building.ids) {
      lookup.set(id, building.name);
    }
  }

  const options = await fetchMaintenanceRequestOptions();
  const rawBuildings = toRecord(options.data.buildings);

  if (!rawBuildings) {
    return lookup;
  }

  for (const [idText, label] of Object.entries(rawBuildings)) {
    const id = Number(idText);

    if (!Number.isFinite(id) || typeof label !== 'string') {
      continue;
    }

    const normalized = normalizeBuildingLabel(label);

    if (!normalized) {
      continue;
    }

    for (const building of BUILDING_DEFINITIONS) {
      if (building.aliases.some((alias) => matchesBuildingAlias(normalized, alias))) {
        lookup.set(id, building.name);
        break;
      }
    }
  }

  return lookup;
}

function getBuildingCandidates(request: FmxMaintenanceRequest): string[] {
  const requestRecord = request as Record<string, unknown>;
  const locationDetailsRecord = asRecord(request.locationDetails);
  const locationRecord = asRecord(requestRecord.location);

  return collectUniqueStrings([
    request.building,
    request.site,
    request.location,
    requestRecord.buildingName,
    requestRecord.siteName,
    requestRecord.locationName,
    requestRecord.facility,
    requestRecord.facilityName,
    requestRecord.campus,
    requestRecord.campusName,
    request.locationDetails?.buildingName,
    request.locationDetails?.siteName,
    request.locationDetails?.name,
    locationDetailsRecord?.building,
    locationDetailsRecord?.buildingLabel,
    locationDetailsRecord?.site,
    locationDetailsRecord?.siteLabel,
    locationDetailsRecord?.location,
    locationDetailsRecord?.locationName,
    locationRecord?.building,
    locationRecord?.buildingName,
    locationRecord?.site,
    locationRecord?.siteName,
    locationRecord?.name,
    locationRecord?.label,
    locationRecord?.fullName,
  ]);
}

function getBuildingId(request: FmxMaintenanceRequest): number | undefined {
  const requestRecord = request as Record<string, unknown>;
  const buildingIdCandidates = [
    requestRecord.buildingID,
    requestRecord.buildingId,
    requestRecord.locationBuildingID,
    requestRecord.locationBuildingId,
  ];

  for (const candidate of buildingIdCandidates) {
    const id = toOptionalNumber(candidate);

    if (id !== undefined) {
      return id;
    }
  }

  return undefined;
}

function normalizeBuildingLabel(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ');

  return normalized.length > 0 ? normalized : undefined;
}

function matchesBuildingAlias(candidate: string, alias: string): boolean {
  const normalizedAlias = normalizeBuildingLabel(alias);

  if (!normalizedAlias) {
    return false;
  }

  if (candidate === normalizedAlias) {
    return true;
  }

  return candidate.startsWith(`${normalizedAlias} `)
    || candidate.endsWith(` ${normalizedAlias}`)
    || candidate.includes(` ${normalizedAlias} `);
}

function collectUniqueStrings(values: unknown[]): string[] {
  const results: string[] = [];
  const seen = new Set<string>();

  for (const value of values) {
    if (typeof value !== 'string') {
      continue;
    }

    const trimmed = value.trim();

    if (!trimmed || seen.has(trimmed)) {
      continue;
    }

    seen.add(trimmed);
    results.push(trimmed);
  }

  return results;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }

  return value as Record<string, unknown>;
}

function toRecord(value: unknown): Record<string, unknown> | undefined {
  if (Array.isArray(value)) {
    return undefined;
  }

  return asRecord(value);
}

function toOptionalNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number(value);

    return Number.isFinite(parsed) ? parsed : undefined;
  }

  return undefined;
}
