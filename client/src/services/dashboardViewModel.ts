import type {
  DashboardAlert,
  DashboardBuildingWorkOrder,
  DashboardSourceHealth,
  DashboardSummary,
} from '../types/dashboard';
import { formatDateTime } from '../utils/formatDateTime';

type StatusTone = 'normal' | 'watch' | 'action';

export type DashboardPageViewModel = {
  generatedAtLabel: string;
  generatedAtStatusLabel: string;
  generatedAtStatusTone: StatusTone;
  operationsStatusLabel: string;
  operationsStatusTone: StatusTone;
  statusMessage: string;
  sourceHealthSummary: string;
  sourceHealthUpdatedLabel: string;
  weatherStatusLabel: string;
  weatherStatusTone: StatusTone;
  mainStatusSummary: string;
  kpiCards: Array<{
    title: string;
    value: string;
    subtitle: string;
    trend: string;
    tone: StatusTone;
    items?: DashboardBuildingWorkOrder[];
  }>;
  alertItems: Array<{
    title: string;
    message: string;
    tone: StatusTone;
  }>;
  outageHighlights: Array<{
    eyebrow: string;
    title: string;
    detail: string;
  }>;
  footerTiles: Array<{
    label: string;
    value: string;
    detail: string;
  }>;
  dashboardNotice: {
    tone: StatusTone;
    title: string;
    detail: string;
  } | null;
};

export function createDashboardPageViewModel(
  data: DashboardSummary | null,
  loading: boolean,
  isRefreshing: boolean,
  error: string | null,
  isStale: boolean,
): DashboardPageViewModel {
  const generatedAtLabel = data
    ? formatDateTime(new Date(data.generatedAt))
    : 'Waiting for data';
  const operationsStatusTone = data?.status ?? 'watch';
  const operationsStatusLabel = getOperationsStatusLabel(data?.status);
  const generatedAtStatus = getGeneratedAtStatus(loading, isRefreshing, isStale);
  const statusMessage = getStatusMessage(data, loading, error, isStale);
  const sourceHealthSummary = summarizeSourceHealth(data?.sourceHealth);
  const sourceHealthUpdatedLabel = getLatestSourceSyncLabel(data?.sourceHealth);

  return {
    generatedAtLabel,
    generatedAtStatusLabel: generatedAtStatus.label,
    generatedAtStatusTone: generatedAtStatus.tone,
    operationsStatusLabel,
    operationsStatusTone,
    statusMessage,
    sourceHealthSummary,
    sourceHealthUpdatedLabel,
    weatherStatusLabel: getSourceStatusLabel(data?.sourceHealth?.weather.status),
    weatherStatusTone: mapSourceStatusToTone(data?.sourceHealth?.weather.status),
    mainStatusSummary:
      data?.outageSummary?.summary ??
      'Large-format operational content will continue to expand here as more backend integrations are added.',
    kpiCards: [
      {
        title: 'Open Work Orders',
        value: data ? String(data.kpis.openWorkOrders) : '--',
        subtitle: 'Current district-wide facilities backlog.',
        trend: getKpiTrendText(loading, isRefreshing, isStale, 'Live summary from backend'),
        tone: operationsStatusTone,
      },
      {
        title: 'Top Buildings',
        value: data?.topSchoolWorkOrders.length ? '' : '--',
        subtitle: 'Most open work orders.',
        trend: data
          ? isStale
            ? 'Using prior school ranking while refresh is delayed'
            : 'Ranked by current open school work orders'
          : 'Loading top school work orders',
        tone: 'watch',
        items: data?.topSchoolWorkOrders.slice(0, 3) ?? [],
      },
      {
        title: 'High Priority Open',
        value: data ? String(data.kpis.highPriorityOpen) : '--',
        subtitle: 'Priority facilities issues still waiting for closure.',
        trend: getKpiTrendText(
          loading,
          isRefreshing,
          isStale,
          'Priority queue from current FMX summary',
        ),
        tone: data && data.kpis.highPriorityOpen > 0 ? 'watch' : 'normal',
      },
      {
        title: 'New Today',
        value: data ? String(data.kpis.newToday) : '--',
        subtitle: 'Same-day inbound work order volume.',
        trend: getKpiTrendText(
          loading,
          isRefreshing,
          isStale,
          'Updated on polling interval',
        ),
        tone: data?.status ?? 'watch',
      },
      {
        title: 'Closed Today',
        value: data ? String(data.kpis.closedToday) : '--',
        subtitle: 'Daily completion throughput across sites.',
        trend: getKpiTrendText(
          loading,
          isRefreshing,
          isStale,
          'Updated on polling interval',
        ),
        tone: 'normal',
      },
    ],
    alertItems: data?.alerts.length
      ? data.alerts.map((alert) => ({
          title: alert.site ? `${alert.title} (${alert.site})` : alert.title,
          message: `${alert.message} Reported ${formatDateTime(new Date(alert.reportedAt))}.`,
          tone: mapAlertSeverityToTone(alert.severity),
        }))
      : getFallbackAlertItems(error),
    outageHighlights: [
      {
        eyebrow: 'Outage Summary',
        title: 'Active Outage Rollup',
        detail: data?.outageSummary
          ? `${data.outageSummary.affectedSites} affected site${data.outageSummary.affectedSites === 1 ? '' : 's'} and ${data.outageSummary.customersImpacted} reported customers impacted.`
          : 'Waiting for outage summary from backend.',
      },
      {
        eyebrow: 'Operational Note',
        title: 'Priority Incident Callout',
        detail: statusMessage,
      },
      {
        eyebrow: 'Source Refresh',
        title: 'Affected Facilities',
        detail: data?.alerts.length
          ? getAffectedSitesSummary(
              data.alerts
                .map((alert) => alert.site)
                .filter((site): site is string => Boolean(site)),
            )
          : 'No active alert sites returned yet.',
      },
    ],
    footerTiles: [
      {
        label: 'Polling Cadence',
        value: '30 seconds',
        detail: getPollingCadenceDetail(loading, isRefreshing, error, isStale),
      },
      {
        label: 'Source Health Summary',
        value: sourceHealthSummary,
        detail: data?.sourceHealth
          ? data.sourceHealth.outageFeed.message
          : 'Source health appears once the backend summary loads.',
      },
      {
        label: 'District Facilities',
        value: data
          ? `${countUnique(
              data.alerts
                .map((alert) => alert.site)
                .filter((site): site is string => Boolean(site)),
            )} active sites`
          : '--',
        detail:
          data?.outageSummary?.summary ??
          'Facility impact summary appears once data is available.',
      },
    ],
    dashboardNotice: getDashboardNotice(data, loading, error, isStale),
  };
}

function getGeneratedAtStatus(
  loading: boolean,
  isRefreshing: boolean,
  isStale: boolean,
): { label: string; tone: StatusTone } {
  if (loading) {
    return { label: 'LOADING', tone: 'watch' };
  }

  if (isStale) {
    return { label: 'STALE', tone: 'action' };
  }

  if (isRefreshing) {
    return { label: 'REFRESHING', tone: 'watch' };
  }

  return { label: 'LIVE', tone: 'normal' };
}

function getStatusMessage(
  data: DashboardSummary | null,
  loading: boolean,
  error: string | null,
  isStale: boolean,
): string {
  if (error && !data) {
    return `Dashboard summary is unavailable right now. ${error}`;
  }

  if (isStale && data) {
    return `${data.statusMessage} Displayed data is older than the normal refresh interval.`;
  }

  if (loading && !data) {
    return 'Loading district operations summary from backend.';
  }

  return data?.statusMessage ?? 'Waiting for district operations summary.';
}

function getKpiTrendText(
  loading: boolean,
  isRefreshing: boolean,
  isStale: boolean,
  readyText: string,
): string {
  if (loading) {
    return 'Loading current totals';
  }

  if (isStale) {
    return 'Using older summary while refresh is delayed';
  }

  if (isRefreshing) {
    return 'Refreshing current totals';
  }

  return readyText;
}

function getPollingCadenceDetail(
  loading: boolean,
  isRefreshing: boolean,
  error: string | null,
  isStale: boolean,
): string {
  if (loading) {
    return 'The first dashboard summary is loading now.';
  }

  if (isStale) {
    return error
      ? `Refresh is delayed and the last request failed: ${error}`
      : 'Refresh is delayed, and the dashboard is holding the last successful summary.';
  }

  if (error) {
    return `The latest refresh attempt failed: ${error}`;
  }

  if (isRefreshing) {
    return 'A background refresh is in progress.';
  }

  return 'Summary endpoint refreshes automatically after the initial load.';
}

function getDashboardNotice(
  data: DashboardSummary | null,
  loading: boolean,
  error: string | null,
  isStale: boolean,
) {
  if (loading && !data) {
    return {
      tone: 'watch' as const,
      title: 'Loading dashboard summary',
      detail: 'The layout stays available while the first operational snapshot is retrieved.',
    };
  }

  if (isStale) {
    return {
      tone: 'action' as const,
      title: 'Showing stale summary',
      detail: error
        ? `The latest refresh failed, so the dashboard is holding the last successful update. ${error}`
        : 'The latest summary is older than expected, so the dashboard is holding the last successful update.',
    };
  }

  if (error && data) {
    return {
      tone: 'watch' as const,
      title: 'Background refresh delayed',
      detail: `The dashboard is still operating from the last successful summary. ${error}`,
    };
  }

  if (error) {
    return {
      tone: 'action' as const,
      title: 'Dashboard data unavailable',
      detail: error,
    };
  }

  return null;
}

function getOperationsStatusLabel(status?: StatusTone): string {
  if (status === 'action') {
    return 'ACTION REQUIRED';
  }

  if (status === 'watch') {
    return 'WATCH STATUS';
  }

  return 'NORMAL OPERATIONS';
}

function mapAlertSeverityToTone(
  severity: DashboardAlert['severity'],
): StatusTone {
  if (severity === 'info') {
    return 'normal';
  }

  if (severity === 'warning') {
    return 'watch';
  }

  return 'action';
}

function mapSourceStatusToTone(
  status?: DashboardSourceHealth['weather']['status'],
): StatusTone {
  if (status === 'degraded') {
    return 'watch';
  }

  if (status === 'unavailable') {
    return 'action';
  }

  return 'normal';
}

function getSourceStatusLabel(
  status?: DashboardSourceHealth['weather']['status'],
): string {
  if (!status) {
    return 'LOADING';
  }

  return status.toUpperCase();
}

function summarizeSourceHealth(
  sourceHealth: DashboardSourceHealth | undefined,
): string {
  if (!sourceHealth) {
    return 'Waiting';
  }

  const statuses = Object.values(sourceHealth).map((entry) => entry.status);
  const healthyCount = statuses.filter((status) => status === 'healthy').length;
  const degradedCount = statuses.filter((status) => status === 'degraded').length;
  const unavailableCount = statuses.filter(
    (status) => status === 'unavailable',
  ).length;

  return `${healthyCount} healthy / ${degradedCount} degraded / ${unavailableCount} unavailable`;
}

function getLatestSourceSyncLabel(
  sourceHealth: DashboardSourceHealth | undefined,
): string {
  if (!sourceHealth) {
    return 'Waiting for sync';
  }

  const latestSyncAt = Object.values(sourceHealth)
    .map((entry) => entry.lastSuccessfulSyncAt)
    .sort();

  const latestSyncValue = latestSyncAt[latestSyncAt.length - 1];

  return latestSyncValue
    ? formatDateTime(new Date(latestSyncValue))
    : 'Waiting for sync';
}

function countUnique(values: string[]): number {
  return new Set(values).size;
}

function getAffectedSitesSummary(sites: string[]): string {
  const uniqueSites = [...new Set(sites)];

  if (uniqueSites.length === 0) {
    return 'No active sites currently called out in alerts.';
  }

  return uniqueSites.join(', ');
}

function getFallbackAlertItems(error: string | null) {
  return [
    {
      title: error ? 'Dashboard data unavailable' : 'Loading backend summary',
      message: error
        ? `The UI is waiting for the backend summary endpoint to respond. ${error}`
        : 'The alert stack will populate as soon as the first dashboard summary response arrives.',
      tone: error ? ('action' as const) : ('watch' as const),
    },
  ];
}
