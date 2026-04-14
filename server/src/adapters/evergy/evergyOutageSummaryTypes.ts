export interface KubraSummaryMetricValue {
  val: number;
}

export interface KubraSummaryTotal {
  summaryTotalId: string;
  total_cust_a?: KubraSummaryMetricValue;
  total_percent_cust_a?: KubraSummaryMetricValue;
  total_percent_cust_active?: KubraSummaryMetricValue;
  total_cust_s?: number;
  total_outages?: number;
}

export interface KubraSummaryPageMode {
  mode?: string;
  redirectURL?: string;
  pausePublish?: boolean;
}

export interface KubraSummaryFileData {
  totals?: KubraSummaryTotal[];
  date_generated?: string;
  overwritten_ca?: boolean;
  overwritten_etr?: boolean;
  page_mode?: KubraSummaryPageMode;
}

export interface KubraSummaryResponse {
  fileTitle?: string;
  summaryFileData?: KubraSummaryFileData;
}

export interface EvergyOutageSummary {
  generatedAt: string;
  totalOutages: number;
  affectedCustomers: number;
  affectedCustomerPercentage: number;
  activeCustomerPercentage: number;
  pageMode: string;
  redirectUrl?: string;
  pausePublish: boolean;
}
