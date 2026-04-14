import { fetchEvergyOutageSummary } from '../adapters/evergy/index.js';
import type { DashboardOutageSummary } from '../types/dashboard.js';

export async function getLiveEvergyOutageSummary(): Promise<DashboardOutageSummary> {
  const outageSummary = await fetchEvergyOutageSummary();

  return {
    affectedSites: outageSummary.totalOutages,
    customersImpacted: outageSummary.affectedCustomers,
    totalOutages: outageSummary.totalOutages,
    affectedCustomers: outageSummary.affectedCustomers,
    affectedCustomerPercentage: outageSummary.affectedCustomerPercentage,
    activeCustomerPercentage: outageSummary.activeCustomerPercentage,
    pageMode: outageSummary.pageMode,
    generatedAt: outageSummary.generatedAt,
    sourceStatus: 'healthy',
    status: resolveOutageStatus(outageSummary),
    summary: buildOutageSummaryText(outageSummary),
    lastUpdatedAt: outageSummary.generatedAt,
  };
}

function resolveOutageStatus(outageSummary: {
  totalOutages: number;
  affectedCustomers: number;
  pausePublish: boolean;
  pageMode: string;
}): DashboardOutageSummary['status'] {
  if (outageSummary.pausePublish || outageSummary.pageMode !== 'BLUESKY') {
    return 'limited';
  }

  if (outageSummary.totalOutages > 0 || outageSummary.affectedCustomers > 0) {
    return 'active';
  }

  return 'none';
}

function buildOutageSummaryText(outageSummary: {
  totalOutages: number;
  affectedCustomers: number;
  affectedCustomerPercentage: number;
  activeCustomerPercentage: number;
  pageMode: string;
  pausePublish: boolean;
}): string {
  const modeSuffix = outageSummary.pausePublish
    ? ` Publish pause is enabled in ${outageSummary.pageMode} mode.`
    : ` Page mode is ${outageSummary.pageMode}.`;

  if (outageSummary.totalOutages === 0 && outageSummary.affectedCustomers === 0) {
    return `Evergy reports no active outages affecting tracked customers.${modeSuffix}`;
  }

  return `Evergy reports ${outageSummary.totalOutages} outage${outageSummary.totalOutages === 1 ? '' : 's'} affecting ${outageSummary.affectedCustomers} customers (${outageSummary.affectedCustomerPercentage}% impacted, ${outageSummary.activeCustomerPercentage}% active).${modeSuffix}`;
}
