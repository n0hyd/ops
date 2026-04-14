export type OperationsStatus = 'normal' | 'watch' | 'action';

export type AlertSeverity = 'info' | 'warning' | 'critical';

export type AlertSource = 'fmx' | 'outageFeed' | 'weather' | 'district' | 'system';

export interface StatusReason {
  code: string;
  message: string;
  source: AlertSource;
  severity: AlertSeverity;
}

export interface StatusSummary {
  status: OperationsStatus;
  message: string;
  reasons: StatusReason[];
}
