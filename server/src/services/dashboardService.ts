import type {
  DashboardBuildingWorkOrder,
  DashboardOutageSummary,
  DashboardSourceHealth,
  DashboardSummaryResponse,
} from '../types/dashboard.js';
import { buildFmxMetricAlerts } from './fmxAlertRulesService.js';
import { getLiveEvergyOutageSummary } from './evergyOutageSummaryService.js';
import { getLiveMaintenanceDashboardSnapshot } from './fmxMetricsService.js';
import { resolveOperationsStatus } from './operationsStatusResolverService.js';

export async function getDashboardSummary(): Promise<DashboardSummaryResponse> {
  const summary = createDashboardSummaryBase();
  const generatedAt = new Date().toISOString();
  const [fmxResult, outageResult] = await Promise.allSettled([
    getLiveMaintenanceDashboardSnapshot(),
    getLiveEvergyOutageSummary(),
  ]);

  const kpis = fmxResult.status === 'fulfilled' ? fmxResult.value.kpis : summary.kpis;
  const buildingWorkOrders =
    fmxResult.status === 'fulfilled' ? fmxResult.value.buildingWorkOrders : summary.buildingWorkOrders;
  const topSchoolWorkOrders =
    fmxResult.status === 'fulfilled' ? fmxResult.value.topSchoolWorkOrders : summary.topSchoolWorkOrders;
  const outageSummary =
    outageResult.status === 'fulfilled' ? outageResult.value : summary.outageSummary;
  const sourceHealth = buildSourceHealth(summary, {
    fmx:
      fmxResult.status === 'fulfilled'
        ? {
            status: 'healthy',
            lastSuccessfulSyncAt: generatedAt,
            message: 'Live FMX maintenance metrics refreshed successfully.',
          }
        : {
            status: 'unavailable',
            lastSuccessfulSyncAt: summary.sourceHealth?.fmx.lastSuccessfulSyncAt ?? generatedAt,
            message: 'Live FMX maintenance metrics were unavailable; using fallback KPI values.',
          },
    outageFeed:
      outageResult.status === 'fulfilled'
        ? {
            status: 'healthy',
            lastSuccessfulSyncAt: outageResult.value.lastUpdatedAt,
            message: 'Live Evergy outage summary refreshed successfully.',
          }
        : {
            status: 'unavailable',
            lastSuccessfulSyncAt: summary.sourceHealth?.outageFeed.lastSuccessfulSyncAt ?? generatedAt,
            message: 'Live Evergy outage summary was unavailable; using fallback outage data.',
          },
  });

  return composeDashboardSummary(summary, {
    generatedAt,
    kpis,
    buildingWorkOrders,
    topSchoolWorkOrders,
    outageSummary,
    sourceHealth,
  });
}

function createDashboardSummaryBase(): DashboardSummaryResponse {
  const now = new Date();
  const generatedAt = now.toISOString();
  const eighteenMinutesAgo = new Date(now.getTime() - 18 * 60 * 1000).toISOString();
  const sixMinutesAgo = new Date(now.getTime() - 6 * 60 * 1000).toISOString();

  const baseSummary: DashboardSummaryResponse = {
    generatedAt,
    status: 'normal',
    statusMessage: 'All systems within expected thresholds',
    statusSummary: {
      status: 'normal',
      message: 'All systems within expected thresholds',
      reasons: [],
    },
    kpis: {
      openWorkOrders: 47,
      newToday: 11,
      closedToday: 8,
      overdueOpen: 6,
      highPriorityOpen: 4,
    },
    buildingWorkOrders: createFallbackBuildingWorkOrders(),
    topSchoolWorkOrders: createFallbackTopSchoolWorkOrders(),
    alerts: [],
    outageSummary: {
      affectedSites: 0,
      customersImpacted: 0,
      totalOutages: 0,
      affectedCustomers: 0,
      affectedCustomerPercentage: 0,
      activeCustomerPercentage: 0,
      pageMode: 'UNKNOWN',
      generatedAt: eighteenMinutesAgo,
      sourceStatus: 'degraded',
      status: 'limited',
      summary: 'Live Evergy outage summary is unavailable; using fallback outage data.',
      lastUpdatedAt: eighteenMinutesAgo,
    },
    sourceHealth: {
      fmx: {
        status: 'degraded',
        lastSuccessfulSyncAt: sixMinutesAgo,
        message: 'Live FMX KPI refresh status will be reported here.',
      },
      outageFeed: {
        status: 'degraded',
        lastSuccessfulSyncAt: eighteenMinutesAgo,
        message: 'Using fallback Evergy outage summary while the live source is unavailable.',
      },
      weather: {
        status: 'healthy',
        lastSuccessfulSyncAt: sixMinutesAgo,
        message: 'Weather dependency is represented with mock freshness metadata.',
      },
    },
  };

  return composeDashboardSummary(baseSummary, {
    generatedAt,
    kpis: baseSummary.kpis,
    buildingWorkOrders: baseSummary.buildingWorkOrders,
    topSchoolWorkOrders: baseSummary.topSchoolWorkOrders,
    outageSummary: baseSummary.outageSummary,
    sourceHealth: baseSummary.sourceHealth,
  });
}

function buildSourceHealth(
  summary: DashboardSummaryResponse,
  healthUpdates: Pick<DashboardSourceHealth, 'fmx' | 'outageFeed'>,
): DashboardSummaryResponse['sourceHealth'] {
  if (!summary.sourceHealth) {
    return summary.sourceHealth;
  }

  return {
    ...summary.sourceHealth,
    ...healthUpdates,
  };
}

function composeDashboardSummary(
  summary: DashboardSummaryResponse,
  options: {
    generatedAt: string;
    kpis: DashboardSummaryResponse['kpis'];
    buildingWorkOrders: DashboardSummaryResponse['buildingWorkOrders'];
    topSchoolWorkOrders: DashboardSummaryResponse['topSchoolWorkOrders'];
    outageSummary: DashboardOutageSummary | undefined;
    sourceHealth: DashboardSummaryResponse['sourceHealth'];
  },
): DashboardSummaryResponse {
  const alerts = buildFmxMetricAlerts(options.kpis, {
    now: new Date(options.generatedAt),
    sourceHealth: options.sourceHealth?.fmx,
  });
  const outageSummary = options.outageSummary
    ? {
        ...options.outageSummary,
        generatedAt: options.outageSummary.generatedAt ?? options.outageSummary.lastUpdatedAt,
        sourceStatus: options.sourceHealth?.outageFeed.status ?? options.outageSummary.sourceStatus,
        lastUpdatedAt: options.outageSummary.lastUpdatedAt ?? options.generatedAt,
      }
    : undefined;
  const statusSummary = resolveOperationsStatus({
    alerts,
    sourceHealth: options.sourceHealth ? { fmx: options.sourceHealth.fmx } : undefined,
  });

  return {
    ...summary,
    generatedAt: options.generatedAt,
    kpis: options.kpis,
    buildingWorkOrders: options.buildingWorkOrders,
    topSchoolWorkOrders: options.topSchoolWorkOrders,
    alerts,
    outageSummary,
    status: statusSummary.status,
    statusMessage: statusSummary.message,
    statusSummary,
    sourceHealth: options.sourceHealth,
  };
}

function createFallbackBuildingWorkOrders(): DashboardBuildingWorkOrder[] {
  return [
    { building: 'Cooper', openWorkOrders: 3 },
    { building: 'Derby Hills', openWorkOrders: 4 },
    { building: 'El Paso', openWorkOrders: 2 },
    { building: 'Oaklawn', openWorkOrders: 5 },
    { building: 'Park Hill', openWorkOrders: 6 },
    { building: 'Stone Creek', openWorkOrders: 4 },
    { building: 'Swaney', openWorkOrders: 3 },
    { building: 'Tanglewood', openWorkOrders: 4 },
    { building: 'Wineteer', openWorkOrders: 2 },
    { building: 'DMS', openWorkOrders: 5 },
    { building: 'DNMS', openWorkOrders: 3 },
    { building: 'DHS', openWorkOrders: 4 },
    { building: 'Admin', openWorkOrders: 2 },
    { building: 'Kitchen', openWorkOrders: 2 },
    { building: 'Transportation', openWorkOrders: 3 },
    { building: 'Boys & Girls Club', openWorkOrders: 1 },
    { building: 'Carlton', openWorkOrders: 1 },
    { building: 'ESC', openWorkOrders: 2 },
    { building: 'Grace Med', openWorkOrders: 1 },
    { building: 'Operations', openWorkOrders: 2 },
    { building: 'Panther Stadium', openWorkOrders: 1 },
  ];
}

function createFallbackTopSchoolWorkOrders(): DashboardBuildingWorkOrder[] {
  return [
    { building: 'Park Hill', openWorkOrders: 6 },
    { building: 'Oaklawn', openWorkOrders: 5 },
    { building: 'DMS', openWorkOrders: 5 },
  ];
}
