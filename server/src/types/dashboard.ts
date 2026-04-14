import type {
  AlertSeverity,
  AlertSource,
  OperationsStatus,
  StatusReason,
  StatusSummary,
} from './operations.js';

export type { AlertSeverity, AlertSource, OperationsStatus, StatusReason, StatusSummary };

export type SourceHealthStatus = 'healthy' | 'degraded' | 'unavailable';

export interface DashboardKpis {
  openWorkOrders: number;
  newToday: number;
  closedToday: number;
  overdueOpen: number;
  highPriorityOpen: number;
}

export interface DashboardBuildingWorkOrder {
  building: string;
  openWorkOrders: number | string;
}

export interface DashboardAlertMetadata {
  metricKey?: keyof DashboardKpis | 'sourceHealth';
  currentValue?: number;
  threshold?: number;
  lastSuccessfulSyncAt?: string;
  ageMinutes?: number;
}

export interface DashboardAlert {
  id: string;
  severity: AlertSeverity;
  source: AlertSource;
  title: string;
  message: string;
  site?: string;
  reportedAt: string;
  metadata?: DashboardAlertMetadata;
}

export interface DashboardOutageSummary {
  affectedSites: number;
  customersImpacted: number;
  totalOutages: number;
  affectedCustomers: number;
  affectedCustomerPercentage: number;
  activeCustomerPercentage: number;
  pageMode: string;
  generatedAt: string;
  sourceStatus: SourceHealthStatus;
  status: 'none' | 'limited' | 'active';
  summary: string;
  lastUpdatedAt: string;
}

export interface DashboardSourceHealthEntry {
  status: SourceHealthStatus;
  lastSuccessfulSyncAt: string;
  message: string;
}

export interface DashboardSourceHealth {
  fmx: DashboardSourceHealthEntry;
  outageFeed: DashboardSourceHealthEntry;
  weather: DashboardSourceHealthEntry;
}

export interface DashboardSummaryResponse {
  generatedAt: string;
  status: OperationsStatus;
  statusMessage: string;
  statusSummary: StatusSummary;
  kpis: DashboardKpis;
  buildingWorkOrders: DashboardBuildingWorkOrder[];
  topSchoolWorkOrders: DashboardBuildingWorkOrder[];
  alerts: DashboardAlert[];
  outageSummary?: DashboardOutageSummary;
  sourceHealth?: DashboardSourceHealth;
}
