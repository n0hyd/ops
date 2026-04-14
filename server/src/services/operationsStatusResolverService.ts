import type {
  DashboardAlert,
  DashboardSourceHealth,
  OperationsStatus,
  StatusReason,
  StatusSummary,
} from '../types/dashboard.js';

interface ResolveOperationsStatusOptions {
  alerts: DashboardAlert[];
  sourceHealth?: Pick<DashboardSourceHealth, 'fmx'>;
}

export function resolveOperationsStatus(
  options: ResolveOperationsStatusOptions,
): StatusSummary {
  const status = getOperationsStatus(options.alerts);
  const reasons = buildStatusReasons(options.alerts);

  return {
    status,
    // The top bar should stay short and stable, so prefer the highest-priority
    // alert title over a synthesized paragraph when an active condition exists.
    message: buildStatusMessage(status, options.alerts, options.sourceHealth?.fmx),
    reasons,
  };
}

function getOperationsStatus(alerts: DashboardAlert[]): OperationsStatus {
  if (alerts.some((alert) => alert.severity === 'critical')) {
    return 'action';
  }

  if (alerts.some((alert) => alert.severity === 'warning')) {
    return 'watch';
  }

  return 'normal';
}

function buildStatusReasons(alerts: DashboardAlert[]): StatusReason[] {
  return alerts.map((alert) => ({
    code: alert.id,
    message: alert.message,
    source: alert.source,
    severity: alert.severity,
  }));
}

function buildStatusMessage(
  status: OperationsStatus,
  alerts: DashboardAlert[],
  fmxHealth: DashboardSourceHealth['fmx'] | undefined,
): string {
  if (status === 'normal') {
    return 'All systems within expected thresholds';
  }

  const topAlert = getTopPriorityAlert(alerts);

  if (topAlert) {
    return topAlert.title;
  }

  if (fmxHealth?.status === 'unavailable') {
    return 'FMX maintenance data unavailable';
  }

  if (fmxHealth?.status === 'degraded') {
    return 'FMX maintenance source degraded';
  }

  return status === 'action'
    ? 'Critical operational conditions require attention'
    : 'Operational thresholds are elevated';
}

function getTopPriorityAlert(alerts: DashboardAlert[]): DashboardAlert | undefined {
  return [...alerts].sort((left, right) => {
    const severityDelta = getSeverityRank(right.severity) - getSeverityRank(left.severity);

    if (severityDelta !== 0) {
      return severityDelta;
    }

    return right.reportedAt.localeCompare(left.reportedAt);
  })[0];
}

function getSeverityRank(severity: DashboardAlert['severity']): number {
  if (severity === 'critical') {
    return 3;
  }

  if (severity === 'warning') {
    return 2;
  }

  return 1;
}
