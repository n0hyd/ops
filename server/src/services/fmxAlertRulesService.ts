import type {
  DashboardAlert,
  DashboardKpis,
  DashboardSourceHealthEntry,
} from '../types/dashboard.js';

// These defaults intentionally live in one place so Phase 6 can tune or externalize
// them without rewriting the alert evaluation flow.
export const DEFAULT_FMX_ALERT_THRESHOLDS = {
  overdueOpenWarning: 5,
  overdueOpenCritical: 10,
  highPriorityOpenWarning: 1,
  highPriorityOpenCritical: 4,
  openWorkOrdersWarning: 40,
  openWorkOrdersCritical: 60,
  newTodayWarning: 15,
  newTodayCritical: 25,
  staleAfterMinutes: 15,
} as const;

type FmxAlertThresholds = typeof DEFAULT_FMX_ALERT_THRESHOLDS;

interface BuildFmxAlertsOptions {
  now?: Date;
  sourceHealth?: DashboardSourceHealthEntry;
  thresholds?: Partial<FmxAlertThresholds>;
}

export function buildFmxMetricAlerts(
  kpis: DashboardKpis,
  options: BuildFmxAlertsOptions = {},
): DashboardAlert[] {
  const now = options.now ?? new Date();
  const thresholds = {
    ...DEFAULT_FMX_ALERT_THRESHOLDS,
    ...options.thresholds,
  };
  const alerts: DashboardAlert[] = [];

  addThresholdAlert(alerts, {
    now,
    metricKey: 'overdueOpen',
    currentValue: kpis.overdueOpen,
    warningThreshold: thresholds.overdueOpenWarning,
    criticalThreshold: thresholds.overdueOpenCritical,
    warningTitle: 'Overdue FMX work orders are elevated',
    criticalTitle: 'Overdue FMX work orders need immediate attention',
    warningMessage:
      'The overdue maintenance backlog is above the watch threshold and should be reviewed for stalled work.',
    criticalMessage:
      'The overdue maintenance backlog is well above the critical threshold and is likely affecting operational response times.',
  });

  addThresholdAlert(alerts, {
    now,
    metricKey: 'highPriorityOpen',
    currentValue: kpis.highPriorityOpen,
    warningThreshold: thresholds.highPriorityOpenWarning,
    criticalThreshold: thresholds.highPriorityOpenCritical,
    warningTitle: 'High-priority FMX work orders are active',
    criticalTitle: 'Multiple high-priority FMX work orders are active',
    warningMessage:
      'At least one high-priority work order is open and should stay visible in the district watch list.',
    criticalMessage:
      'Several high-priority work orders are open at once and may require immediate district coordination.',
  });

  addThresholdAlert(alerts, {
    now,
    metricKey: 'openWorkOrders',
    currentValue: kpis.openWorkOrders,
    warningThreshold: thresholds.openWorkOrdersWarning,
    criticalThreshold: thresholds.openWorkOrdersCritical,
    warningTitle: 'Overall FMX backlog is elevated',
    criticalTitle: 'Overall FMX backlog is unusually high',
    warningMessage:
      'The district-wide FMX backlog is above the normal operating range and should be monitored.',
    criticalMessage:
      'The district-wide FMX backlog is significantly above the normal operating range and may indicate capacity pressure.',
  });

  addThresholdAlert(alerts, {
    now,
    metricKey: 'newToday',
    currentValue: kpis.newToday,
    warningThreshold: thresholds.newTodayWarning,
    criticalThreshold: thresholds.newTodayCritical,
    warningTitle: 'New FMX request volume is elevated today',
    criticalTitle: 'New FMX request volume is unusually high today',
    warningMessage:
      'Same-day inbound work order volume is above the watch threshold and may continue to increase queue pressure.',
    criticalMessage:
      'Same-day inbound work order volume is well above the critical threshold and may require triage or reprioritization.',
  });

  if (options.sourceHealth) {
    const sourceHealthAlert = buildFmxSourceHealthAlert(options.sourceHealth, now, thresholds);

    if (sourceHealthAlert) {
      alerts.push(sourceHealthAlert);
    }
  }

  return sortAlerts(alerts);
}

function addThresholdAlert(
  alerts: DashboardAlert[],
  options: {
    now: Date;
    metricKey: keyof DashboardKpis;
    currentValue: number;
    warningThreshold: number;
    criticalThreshold: number;
    warningTitle: string;
    criticalTitle: string;
    warningMessage: string;
    criticalMessage: string;
  },
) {
  if (options.currentValue >= options.criticalThreshold) {
    alerts.push(
      createMetricAlert({
        metricKey: options.metricKey,
        currentValue: options.currentValue,
        threshold: options.criticalThreshold,
        severity: 'critical',
        title: options.criticalTitle,
        message: options.criticalMessage,
        reportedAt: options.now.toISOString(),
      }),
    );
    return;
  }

  if (options.currentValue >= options.warningThreshold) {
    alerts.push(
      createMetricAlert({
        metricKey: options.metricKey,
        currentValue: options.currentValue,
        threshold: options.warningThreshold,
        severity: 'warning',
        title: options.warningTitle,
        message: options.warningMessage,
        reportedAt: options.now.toISOString(),
      }),
    );
  }
}

function buildFmxSourceHealthAlert(
  sourceHealth: DashboardSourceHealthEntry,
  now: Date,
  thresholds: FmxAlertThresholds,
): DashboardAlert | null {
  if (sourceHealth.status === 'unavailable') {
    return {
      id: 'fmx-source-unavailable',
      title: 'FMX source is unavailable',
      message: sourceHealth.message,
      severity: 'critical',
      source: 'fmx',
      reportedAt: now.toISOString(),
      metadata: {
        metricKey: 'sourceHealth',
        lastSuccessfulSyncAt: sourceHealth.lastSuccessfulSyncAt,
      },
    };
  }

  const ageMinutes = getAgeMinutes(sourceHealth.lastSuccessfulSyncAt, now);

  if (sourceHealth.status === 'degraded' || ageMinutes >= thresholds.staleAfterMinutes) {
    return {
      id: sourceHealth.status === 'degraded' ? 'fmx-source-degraded' : 'fmx-source-stale',
      title:
        sourceHealth.status === 'degraded'
          ? 'FMX source health is degraded'
          : 'FMX source data is stale',
      message:
        sourceHealth.status === 'degraded'
          ? sourceHealth.message
          : `FMX metrics have not refreshed within ${thresholds.staleAfterMinutes} minutes.`,
      severity: 'warning',
      source: 'fmx',
      reportedAt: now.toISOString(),
      metadata: {
        metricKey: 'sourceHealth',
        threshold: thresholds.staleAfterMinutes,
        ageMinutes,
        lastSuccessfulSyncAt: sourceHealth.lastSuccessfulSyncAt,
      },
    };
  }

  return null;
}

function createMetricAlert(options: {
  metricKey: keyof DashboardKpis;
  currentValue: number;
  threshold: number;
  severity: DashboardAlert['severity'];
  title: string;
  message: string;
  reportedAt: string;
}): DashboardAlert {
  return {
    id: `fmx-${options.metricKey}-${options.severity}`,
    title: options.title,
    message: options.message,
    severity: options.severity,
    source: 'fmx',
    reportedAt: options.reportedAt,
    metadata: {
      metricKey: options.metricKey,
      currentValue: options.currentValue,
      threshold: options.threshold,
    },
  };
}

function sortAlerts(alerts: DashboardAlert[]): DashboardAlert[] {
  // Keep alert ordering deterministic so the top bar and alert stack read from
  // the same highest-priority condition on every refresh.
  return [...alerts].sort((left, right) => {
    const severityDelta = getSeverityRank(right.severity) - getSeverityRank(left.severity);

    if (severityDelta !== 0) {
      return severityDelta;
    }

    return right.reportedAt.localeCompare(left.reportedAt);
  });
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

function getAgeMinutes(timestamp: string, now: Date): number {
  const parsed = Date.parse(timestamp);

  if (Number.isNaN(parsed)) {
    return 0;
  }

  return Math.max(0, Math.floor((now.getTime() - parsed) / (60 * 1000)));
}
