import type { DashboardSummary } from '../types/dashboard';

const DEFAULT_API_BASE_URL = '/api';

function joinUrl(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/+$/, '')}${path}`;
}

export async function fetchDashboardSummary(
  signal?: AbortSignal,
): Promise<DashboardSummary> {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
  const response = await fetch(joinUrl(apiBaseUrl, '/dashboard/summary'), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Dashboard summary request failed: ${response.status}`);
  }

  return (await response.json()) as DashboardSummary;
}
