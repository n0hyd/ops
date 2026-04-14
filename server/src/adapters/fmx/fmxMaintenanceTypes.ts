export interface FmxRequestTypeDefinition {
  id: number;
  label: string;
}

export interface FmxRequesterSummary {
  id?: number;
  name?: string;
  email?: string;
}

export interface FmxLocationSummary {
  id?: number;
  name?: string;
  siteName?: string;
  buildingName?: string;
  roomName?: string;
}

export interface FmxPrioritySummary {
  id?: number;
  name?: string;
}

export interface FmxStatusSummary {
  id?: number;
  name?: string;
}

export interface FmxMaintenanceRequestTypeSummary {
  id?: number;
  name?: string;
}

export interface FmxMaintenanceRequest {
  id: number;
  requestNumber?: string;
  subject?: string;
  description?: string;
  status?: string;
  workflowStatus?: string;
  statusID?: number;
  priority?: string;
  priorityID?: number;
  requestType?: string;
  requestTypeID?: number;
  location?: string;
  locationID?: number;
  createdTimeUtc?: string;
  createdDate?: string;
  dueDate?: string;
  neededByDate?: string;
  resolutionTimeUtc?: string;
  resolvedDate?: string;
  updatedDate?: string;
  completedDate?: string;
  requesterName?: string;
  site?: string;
  building?: string;
  room?: string;
  isEmergency?: boolean;
  submittedBy?: FmxRequesterSummary;
  assignedTo?: FmxRequesterSummary;
  locationDetails?: FmxLocationSummary;
  priorityDetails?: FmxPrioritySummary;
  statusDetails?: FmxStatusSummary;
  requestTypeDetails?: FmxMaintenanceRequestTypeSummary;
  [key: string]: unknown;
}

export interface FmxOptionValue {
  id: number;
  value?: string;
  name?: string;
  label?: string;
  isActive?: boolean;
  [key: string]: unknown;
}

export interface FmxMaintenanceRequestOptions {
  requestTypes?: FmxOptionValue[];
  statuses?: FmxOptionValue[];
  priorities?: FmxOptionValue[];
  sites?: FmxOptionValue[];
  buildings?: FmxOptionValue[];
  rooms?: FmxOptionValue[];
  [key: string]: unknown;
}

export interface FmxMaintenanceRequestQuery {
  fromDate?: string;
  toDate?: string;
  resolvedFromDate?: string;
  resolvedToDate?: string;
  requestTypeIDs?: number[];
  statuses?: Array<number | string>;
  limit?: number;
  offset?: number;
  sort?: string;
}

export interface FmxMaintenanceRequestsResult {
  data: FmxMaintenanceRequest[];
  headers: Headers;
  status: number;
  totalCount?: number;
}

export interface FmxMaintenanceRequestOptionsResult {
  data: FmxMaintenanceRequestOptions;
  headers: Headers;
  status: number;
}
