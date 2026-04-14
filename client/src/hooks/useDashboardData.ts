import { useEffect, useRef, useState } from 'react';
import { fetchDashboardSummary } from '../services/dashboardService';
import type { DashboardSummary } from '../types/dashboard';

const DEFAULT_POLL_INTERVAL_MS = 30000;
const STALE_MULTIPLIER = 2;
const FRESHNESS_CHECK_INTERVAL_MS = 15000;

type UseDashboardDataOptions = {
  pollIntervalMs?: number;
};

type UseDashboardDataResult = {
  data: DashboardSummary | null;
  loading: boolean;
  isRefreshing: boolean;
  error: string | null;
  isStale: boolean;
};

export function useDashboardData(
  options: UseDashboardDataOptions = {},
): UseDashboardDataResult {
  const pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_INTERVAL_MS;
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const hasLoadedOnceRef = useRef(false);

  useEffect(() => {
    let disposed = false;

    async function loadSummary() {
      const controller = new AbortController();

      if (!hasLoadedOnceRef.current) {
        setLoading(true);
      } else {
        setIsRefreshing(true);
      }

      try {
        const nextData = await fetchDashboardSummary(controller.signal);

        if (!disposed) {
          setData(nextData);
          setError(null);
          hasLoadedOnceRef.current = true;
          setNow(Date.now());
        }
      } catch (caughtError) {
        if (!disposed && !controller.signal.aborted) {
          console.error('Dashboard summary refresh failed.', caughtError);
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : 'Unable to load dashboard summary.',
          );
        }
      } finally {
        if (!disposed) {
          setLoading(false);
          setIsRefreshing(false);
        }
      }

      return controller;
    }

    let activeController: AbortController | null = null;

    const runLoad = async () => {
      activeController?.abort();
      activeController = await loadSummary();
    };

    void runLoad();
    const intervalId = window.setInterval(() => {
      void runLoad();
    }, pollIntervalMs);

    return () => {
      disposed = true;
      activeController?.abort();
      window.clearInterval(intervalId);
    };
  }, [pollIntervalMs]);

  useEffect(() => {
    const freshnessIntervalId = window.setInterval(() => {
      setNow(Date.now());
    }, FRESHNESS_CHECK_INTERVAL_MS);

    return () => {
      window.clearInterval(freshnessIntervalId);
    };
  }, []);

  const staleThresholdMs = pollIntervalMs * STALE_MULTIPLIER;
  const generatedAtMs = data ? new Date(data.generatedAt).getTime() : null;
  const isStale = generatedAtMs !== null && now - generatedAtMs > staleThresholdMs;

  return { data, loading, isRefreshing, error, isStale };
}
