import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useDashboardData } from '../hooks/useDashboardData';
import { AppLayout } from '../layouts/AppLayout';
import { createDashboardPageViewModel } from '../services/dashboardViewModel';
import type {
  DashboardAlert,
  DashboardSourceHealth,
  SourceHealthStatus,
} from '../types/dashboard';

const sourceHealthOrder: Array<{
  key: keyof DashboardSourceHealth;
  label: string;
}> = [
  { key: 'fmx', label: 'FMX' },
  { key: 'outageFeed', label: 'Evergy' },
  { key: 'weather', label: 'Weather' },
];

const NWS_RADAR_URL =
  'https://radar.weather.gov/?settings=v1_eyJhZ2VuZGEiOnsiaWQiOiJ3ZWF0aGVyIiwiY2VudGVyIjpbLTk3LjMxMiwzNy42NTRdLCJsb2NhdGlvbiI6Wy05Ny4yNjksMzcuNTQ2XSwiem9vbSI6MTEuMTk3ODkxOTk0NDM5NzE3LCJsYXllciI6ImNyZWZfcWNkIn0sImFuaW1hdGluZyI6ZmFsc2UsImJhc2UiOiJzdGFuZGFyZCIsImFydGNjIjpmYWxzZSwiY291bnR5IjpmYWxzZSwiY3dhIjpmYWxzZSwicmZjIjpmYWxzZSwic3RhdGUiOmZhbHNlLCJtZW51Ijp0cnVlLCJzaG9ydEZ1c2VkT25seSI6ZmFsc2UsIm9wYWNpdHkiOnsiYWxlcnRzIjowLjgsImxvY2FsIjowLjYsImxvY2FsU3RhdGlvbnMiOjAuOCwibmF0aW9uYWwiOjAuNn19';
const EVERGY_OUTAGE_MAP_URL = 'https://outagemap.evergy.com/';
const DERBY_LAT = 37.5453;
const DERBY_LON = -97.2701;
const WEATHER_REFRESH_MS = 10 * 60 * 1000;
const RADAR_REFRESH_MS = 2 * 60 * 1000;
const RADAR_WMS_URL =
  'https://opengeo.ncep.noaa.gov/geoserver/conus/conus_bref_qcd/ows?';

type NwsPointResponse = {
  properties: {
    forecast: string;
    observationStations: string;
  };
};

type NwsForecastPeriod = {
  number: number;
  name: string;
  icon: string;
  shortForecast: string;
  detailedForecast: string;
  temperature: number;
  temperatureUnit: string;
};

type NwsForecastResponse = {
  properties: {
    periods: NwsForecastPeriod[];
  };
};

type NwsStationListResponse = {
  observationStations?: string[];
};

type NwsStationResponse = {
  properties?: {
    name?: string;
  };
};

type NwsObservationResponse = {
  properties?: {
    timestamp?: string;
    textDescription?: string;
    temperature?: NwsQuantitativeValue;
    relativeHumidity?: NwsQuantitativeValue;
    windSpeed?: NwsQuantitativeValue;
    windDirection?: NwsQuantitativeValue;
    precipitationLastHour?: NwsQuantitativeValue;
    heatIndex?: NwsQuantitativeValue;
    windChill?: NwsQuantitativeValue;
  };
};

type NwsObservationsCollectionResponse = {
  features?: NwsObservationResponse[];
};

type NwsQuantitativeValue = {
  unitCode?: string;
  value: number | null;
};

type WeatherPanelData = {
  forecastPeriods: NwsForecastPeriod[];
  updatedAt: string | null;
  currentSummary: string;
  currentTemp: string;
  feelsLike: string;
  wind: string;
  humidity: string;
  precipitation: string;
};

export function DashboardPage() {
  const { data, loading, isRefreshing, error, isStale } = useDashboardData();
  const viewModel = createDashboardPageViewModel(
    data,
    loading,
    isRefreshing,
    error,
    isStale,
  );
  const [now, setNow] = useState(() => new Date());
  const [weatherHealthOverride, setWeatherHealthOverride] = useState<
    DashboardSourceHealth['weather'] | null
  >(null);
  const sourceHealth = mergeSourceHealth(data?.sourceHealth, weatherHealthOverride);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  const alerts = data?.alerts.slice(0, 5) ?? [];
  const buildingWorkOrders = data?.buildingWorkOrders ?? [];
  const clock = formatClock(now);
  const statusbarItems = [
    {
      label: `FMX - ${formatSourceStatus(sourceHealth?.fmx.status)}`,
      tone: toneFromSourceStatus(sourceHealth?.fmx.status),
    },
    {
      label: `Evergy - ${formatSourceStatus(sourceHealth?.outageFeed.status)}`,
      tone: toneFromSourceStatus(sourceHealth?.outageFeed.status),
    },
    {
      label: `Weather - ${formatSourceStatus(sourceHealth?.weather.status)}`,
      tone: toneFromSourceStatus(sourceHealth?.weather.status),
    },
  ];

  return (
    <AppLayout>
      <div className="dashboard">
        <div className="row-top">
          <div className="panel box-time">
            <div className="panel-label">System Clock</div>
            <div className="time-display">
              {clock.split('').map((character, index) => (
                <span
                  key={`${character}-${index}`}
                  className={
                    character === ':'
                      ? 'time-display-char time-display-separator'
                      : 'time-display-char'
                  }
                >
                  {character}
                </span>
              ))}
            </div>
            <div className="date-display">{formatDate(now)}</div>
          </div>

          <div className="panel box-alerts">
            <div className="panel-label">Building Work Orders</div>
            <div className="building-grid">
              {buildingWorkOrders.length ? (
                buildingWorkOrders.map((entry) => (
                  <div key={entry.building} className="building-card">
                    <span className="building-name">{entry.building}</span>
                    <span className="building-count">{entry.openWorkOrders}</span>
                  </div>
                ))
              ) : (
                <div className="building-grid-empty">
                  {loading
                    ? 'Loading Operations Summary'
                    : error
                      ? 'Dashboard Feed Delayed'
                      : 'All Quiet in Operations'}
                </div>
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel-label">Data Health</div>
            <div className="alerts-health">
              {sourceHealthOrder.map(({ key, label }) => {
                const entry = sourceHealth?.[key];
                return (
                  <div key={key} className="health-item">
                    <span className={`status-dot ${getSourceDotClass(entry?.status)}`} />
                    <span className="health-name">{label}</span>
                    <span className="health-status">
                      {formatSourceStatus(entry?.status)} -{' '}
                      {formatRelativeAge(entry?.lastSuccessfulSyncAt, now)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="row-metrics">
          {viewModel.kpiCards.map((card) => (
            <div
              key={card.title}
              className={`panel metric-card ${getMetricCardClass(card.title)}`}
            >
              <div className="metric-title">{metricTitle(card.title)}</div>
              {card.items?.length ? (
                <div className="metric-list" aria-label={card.title}>
                  {card.items.map((item) => (
                    <div key={item.building} className="metric-list-row">
                      <span className="metric-list-type">{item.building}</span>
                      <span className="metric-list-count">{item.openWorkOrders}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={`metric-value ${getMetricValueClass(card.title)}`}>
                  {card.value}
                </div>
              )}
              <div className="metric-sub">{metricSub(card.title)}</div>
            </div>
          ))}
        </div>

        <div className="row-content">
          <div className="panel">
            <div className="panel-label">Weather - Derby NWS</div>
            <div className="content-inner">
              <NationalWeatherServicePanel onHealthChange={setWeatherHealthOverride} />
            </div>
          </div>

          <div className="panel">
            <div className="panel-label">Evergy - Outage Map</div>
            <div className="content-inner">
              <div className="outage-panel">
                <div className="outage-summary-grid">
                  <OutageStatCard
                    label="Active Outages"
                    value={formatOutageNumber(data?.outageSummary?.totalOutages)}
                    tone={getOutageStatusTone(
                      data?.outageSummary?.status,
                      data?.outageSummary?.sourceStatus,
                    )}
                  />
                  <OutageStatCard
                    label="Customers Affected"
                    value={formatOutageNumber(data?.outageSummary?.affectedCustomers)}
                    tone={getOutageStatusTone(
                      data?.outageSummary?.status,
                      data?.outageSummary?.sourceStatus,
                    )}
                  />
                  <OutageStatCard
                    label="Source State"
                    value={formatSourceStatus(
                      data?.outageSummary?.sourceStatus ??
                        data?.sourceHealth?.outageFeed.status,
                    )}
                    tone={getOutageStatusTone(
                      data?.outageSummary?.status,
                      data?.outageSummary?.sourceStatus ??
                        data?.sourceHealth?.outageFeed.status,
                    )}
                  />
                  <OutageStatCard
                    label="Updated"
                    value={formatOutageTimestamp(data?.outageSummary?.generatedAt)}
                    tone="neutral"
                  />
                </div>

                <div className="outage-summary-banner">
                  <div className="outage-summary-copy">
                    <div className="outage-summary-title">
                      {data?.outageSummary?.summary ?? 'Waiting for Evergy outage summary.'}
                    </div>
                    <div className="outage-summary-meta">
                      <span>
                        Page Mode: {data?.outageSummary?.pageMode ?? 'UNKNOWN'}
                      </span>
                      <span>
                        Last Sync:{' '}
                        {formatOutageTimestamp(
                          data?.outageSummary?.lastUpdatedAt ??
                            data?.sourceHealth?.outageFeed.lastSuccessfulSyncAt,
                        )}
                      </span>
                    </div>
                  </div>
                  <div
                    className={`outage-state-pill ${getOutageStateClass(
                      data?.outageSummary?.sourceStatus ??
                        data?.sourceHealth?.outageFeed.status,
                    )}`}
                  >
                    {formatOutagePanelState(
                      data?.outageSummary?.status,
                      data?.outageSummary?.sourceStatus ??
                        data?.sourceHealth?.outageFeed.status,
                    )}
                  </div>
                </div>

                <div className="outage-map-shell">
                  <EvergyOutageMapEmbed />
                </div>
              </div>
            </div>
          </div>

          <div className="extras-col">
            <div className="extra-panel extra-panel-fixed">
              <div className="panel-label">Action Alerts</div>
              <div className="extra-alerts">
                {alerts.length ? (
                  alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`mini-alert ${getMiniAlertClass(alert)}`}
                    >
                      <span className="mini-alert-marker">{getMiniAlertMarker(alert)}</span>
                      <span>{formatAlertText(alert)}</span>
                    </div>
                  ))
                ) : (
                  <div className="extra-alerts-empty">
                    {loading
                      ? 'Loading Operations Summary'
                      : error
                        ? 'Dashboard Feed Delayed'
                        : 'All Quiet in Operations'}
                  </div>
                )}
              </div>
            </div>

            <div className="extra-panel">
              <div className="panel-label">Quote of the Day</div>
              <div className="quote-inner">
                <div className="quote-mark">"</div>
                <div className="quote-text">
                  Quote of the day reserved for later wiring.
                </div>
                <div className="quote-attr">- Reserved</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="statusbar">
        {statusbarItems.map((item) => (
          <div key={item.label} className="statusbar-item">
            <span className={`statusbar-dot ${item.tone === 'err' ? 'err' : ''}`} />
            <span>{item.label}</span>
          </div>
        ))}

        <div className="statusbar-sep" />
        <div className="statusbar-item">
          <span>
            {viewModel.footerTiles[0]?.label ?? 'Polling'} -{' '}
            {viewModel.footerTiles[0]?.value ?? '--'}
          </span>
        </div>
        <div className="statusbar-sep" />
        <div className="statusbar-item">
          <span>
            {viewModel.generatedAtStatusLabel} - {viewModel.generatedAtLabel}
          </span>
        </div>
        <div className="statusbar-right">
          <span>GRID: 14px gutter - 10px gap</span>
          <span>FONT: Rajdhani + JetBrains Mono</span>
        </div>
      </div>
    </AppLayout>
  );
}

function OutageStatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'normal' | 'watch' | 'action' | 'neutral';
}) {
  return (
    <div className={`outage-stat-card tone-${tone}`}>
      <div className="outage-stat-label">{label}</div>
      <div className="outage-stat-value">{value}</div>
    </div>
  );
}

function EvergyOutageMapEmbed() {
  const [loaded, setLoaded] = useState(false);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setShowFallback(true);
    }, 4000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  return (
    <div className="outage-map-stage">
      <iframe
        title="Evergy Outage Map"
        src={EVERGY_OUTAGE_MAP_URL}
        className="outage-map-iframe"
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => {
          setLoaded(true);
          setShowFallback(false);
        }}
      />
      <div className="map-grid" />
      <div className="map-frame-outline" />
      <div className="map-frame-outline map-frame-outline-inner" />
      <div className={`outage-map-overlay ${loaded ? 'is-hidden' : ''}`}>
        <div className="placeholder-label">LOADING EVERGY OUTAGE MAP</div>
        <div className="placeholder-sub">
          Attempting live embed from Evergy.
        </div>
      </div>
      <div className={`outage-map-overlay outage-map-fallback ${showFallback ? '' : 'is-hidden'}`}>
        <div className="placeholder-label">MAP VIEW MAY REQUIRE FULL PAGE</div>
        <div className="placeholder-sub">
          If the embed is blocked or blank, open the live Evergy map directly.
        </div>
      </div>
      <a
        className="outage-map-link"
        href={EVERGY_OUTAGE_MAP_URL}
        target="_blank"
        rel="noreferrer"
      >
        Open Full Map
      </a>
    </div>
  );
}

function NationalWeatherServicePanel({
  onHealthChange,
}: {
  onHealthChange: (entry: DashboardSourceHealth['weather']) => void;
}) {
  const [weather, setWeather] = useState<WeatherPanelData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const radarMapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const radarLayerRef = useRef<L.TileLayer.WMS | null>(null);

  const emitWeatherHealth = (status: SourceHealthStatus, message: string) => {
    onHealthChange({
      status,
      lastSuccessfulSyncAt: new Date().toISOString(),
      message,
    });
  };

  useEffect(() => {
    if (!radarMapRef.current || leafletMapRef.current) {
      return;
    }

    const map = L.map(radarMapRef.current, {
      zoomControl: false,
      attributionControl: true,
    }).setView([DERBY_LAT, DERBY_LON], 9);

    leafletMapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    L.circleMarker([DERBY_LAT, DERBY_LON], {
      radius: 6,
      color: '#f59e0b',
      weight: 2,
      fillColor: '#14b8a6',
      fillOpacity: 0.9,
    })
      .addTo(map)
      .bindPopup('Derby, KS');

    radarLayerRef.current = createRadarLayer().addTo(map);

    const refreshRadarOverlay = () => {
      const currentLayer = radarLayerRef.current;

      if (currentLayer) {
        map.removeLayer(currentLayer);
      }

      radarLayerRef.current = createRadarLayer().addTo(map);
    };

    const refreshIntervalId = window.setInterval(
      refreshRadarOverlay,
      RADAR_REFRESH_MS,
    );
    const resizeTimeoutId = window.setTimeout(() => {
      map.invalidateSize();
    }, 0);

    return () => {
      window.clearInterval(refreshIntervalId);
      window.clearTimeout(resizeTimeoutId);
      radarLayerRef.current?.remove();
      leafletMapRef.current?.remove();
      radarLayerRef.current = null;
      leafletMapRef.current = null;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadWeather = async () => {
      try {
        setErrorMessage(null);

        const pointData = await nwsFetch<NwsPointResponse>(
          `https://api.weather.gov/points/${DERBY_LAT},${DERBY_LON}`,
        );

        const [forecastData, stationList] = await Promise.all([
          nwsFetch<NwsForecastResponse>(pointData.properties.forecast),
          nwsFetch<NwsStationListResponse>(pointData.properties.observationStations),
        ]);

        const stationUrl = stationList.observationStations?.[0];

        if (!stationUrl) {
          throw new Error('No nearby observation station found.');
        }

        const [stationMeta, latestObservation, recentObservations] = await Promise.all([
          nwsFetch<NwsStationResponse>(stationUrl),
          nwsFetch<NwsObservationResponse>(`${stationUrl}/observations/latest`),
          nwsFetch<NwsObservationsCollectionResponse>(
            `${stationUrl}/observations?limit=12`,
          ),
        ]);

        if (!active) {
          return;
        }

        setWeather(
          mapWeatherPanelData(
            forecastData,
            stationMeta,
            latestObservation,
            recentObservations.features ?? [],
          ),
        );
        emitWeatherHealth(
          'healthy',
          'NWS weather panel refreshed successfully.',
        );
      } catch (error) {
        if (!active) {
          return;
        }

        setErrorMessage('Unable to load Derby weather data right now.');
        emitWeatherHealth(
          'unavailable',
          error instanceof Error
            ? error.message
            : 'NWS weather panel failed to load.',
        );
      }
    };

    void loadWeather();
    const intervalId = window.setInterval(() => {
      void loadWeather();
    }, WEATHER_REFRESH_MS);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [onHealthChange]);

  return (
    <div className="weather-panel">
      <div className="weather-top-grid">
        <div className="weather-radar-card">
          <div className="weather-radar-frame">
            <div ref={radarMapRef} className="weather-radar-map" />
          </div>
        </div>

        <div className="weather-current-card">
          <div className="weather-current-main">
            <div className="weather-current-copy">
              <div className="weather-temp">{weather?.currentTemp ?? '--'}</div>
              <div className="weather-summary">
                {weather?.currentSummary ?? 'Loading current conditions'}
              </div>
            </div>
          </div>

          <div className="weather-stats-grid">
            <WeatherStat label="Feels Like" value={weather?.feelsLike ?? '--'} />
            <WeatherStat label="Wind" value={weather?.wind ?? '--'} />
            <WeatherStat label="Humidity" value={weather?.humidity ?? '--'} />
            <WeatherStat label="Precipitation" value={weather?.precipitation ?? '--'} />
          </div>
        </div>
      </div>

      <div className="weather-forecast-grid">
        {(weather?.forecastPeriods ?? []).slice(0, 3).map((period) => (
          <article key={period.number} className="weather-forecast-card">
            <div className="weather-forecast-name">{period.name}</div>
            <div className="weather-forecast-temp">
              {period.temperature}°{period.temperatureUnit}
            </div>
            <div className="weather-forecast-text">
              {truncateWeatherText(period.detailedForecast, 110)}
            </div>
          </article>
        ))}

        {!weather ? (
          <div className="weather-loading-strip">
            Loading forecast outlook from api.weather.gov
          </div>
        ) : null}
      </div>

      <div className="weather-footer">
        <span>Data: api.weather.gov</span>
        <span>Radar image refresh: 2 min</span>
      </div>

      {errorMessage ? <div className="weather-error">{errorMessage}</div> : null}
    </div>
  );
}

function WeatherStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="weather-stat-card">
      <div className="weather-stat-label">{label}</div>
      <div className="weather-stat-value">{value}</div>
    </div>
  );
}

function mergeSourceHealth(
  sourceHealth: DashboardSourceHealth | undefined,
  weatherOverride: DashboardSourceHealth['weather'] | null,
): DashboardSourceHealth | undefined {
  if (!sourceHealth) {
    return sourceHealth;
  }

  if (!weatherOverride) {
    return sourceHealth;
  }

  return {
    ...sourceHealth,
    weather: weatherOverride,
  };
}

async function nwsFetch<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/geo+json, application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`NWS request failed: ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as T;
}

function mapWeatherPanelData(
  forecastData: NwsForecastResponse,
  stationMeta: NwsStationResponse,
  latestObservation: NwsObservationResponse,
  recentObservations: NwsObservationResponse[],
): WeatherPanelData {
  const observation = mergeObservationFallbacks(
    latestObservation.properties,
    recentObservations,
  );
  const forecastPeriods = forecastData.properties.periods ?? [];
  const currentPeriod = forecastPeriods[0];
  const windDirection = getWindDirectionLabel(observation?.windDirection?.value);

  return {
    forecastPeriods,
    updatedAt: observation?.timestamp ?? null,
    currentSummary:
      observation?.textDescription ??
      currentPeriod?.shortForecast ??
      'Current conditions unavailable',
    currentTemp: formatTempFahrenheit(observation?.temperature?.value),
    feelsLike: deriveFeelsLike(observation),
    wind: formatWind(observation?.windSpeed, windDirection),
    humidity: formatHumidity(observation?.relativeHumidity?.value),
    precipitation: formatPrecipitation(observation?.precipitationLastHour?.value),
  };
}

function truncateWeatherText(text: string | undefined, maxLength: number): string {
  if (!text) {
    return '';
  }

  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength - 1)}…`;
}

function celsiusToFahrenheit(value: number | null | undefined): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return null;
  }

  return (value * 9) / 5 + 32;
}

function metersPerSecondToMph(value: number | null | undefined): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return null;
  }

  return value * 2.23694;
}

function formatTempFahrenheit(value: number | null | undefined): string {
  const fahrenheit = celsiusToFahrenheit(value);

  if (fahrenheit === null) {
    return '--';
  }

  return `${Math.round(fahrenheit)}°F`;
}

function formatHumidity(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '--';
  }

  return `${Math.round(value)}%`;
}

function formatPrecipitation(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '--';
  }

  const inches = value / 25.4;

  if (inches > 0 && inches < 0.01) {
    return '<0.01 in';
  }

  return `${inches.toFixed(2)} in`;
}

function formatWind(
  speed: NwsQuantitativeValue | undefined,
  directionLabel: string,
): string {
  const mph = convertWindSpeedToMph(speed);

  if (mph === null) {
    return '--';
  }

  return `${directionLabel ? `${directionLabel} ` : ''}${Math.round(mph)} mph`;
}

function deriveFeelsLike(
  observation: NwsObservationResponse['properties'],
): string {
  const heatIndex = observation?.heatIndex?.value;
  const windChill = observation?.windChill?.value;
  const temperature = observation?.temperature?.value;

  if (heatIndex !== null && heatIndex !== undefined) {
    return formatTempFahrenheit(heatIndex);
  }

  if (windChill !== null && windChill !== undefined) {
    return formatTempFahrenheit(windChill);
  }

  return formatTempFahrenheit(temperature);
}

function convertWindSpeedToMph(
  speed: NwsQuantitativeValue | undefined,
): number | null {
  const value = speed?.value;

  if (value === null || value === undefined || Number.isNaN(value)) {
    return null;
  }

  switch (speed?.unitCode) {
    case 'wmoUnit:m_s-1':
      return value * 2.23694;
    case 'wmoUnit:km_h-1':
      return value * 0.621371;
    case 'wmoUnit:kn':
      return value * 1.15078;
    case 'wmoUnit:mi_h-1':
      return value;
    default:
      return value * 0.621371;
  }
}

function getWindDirectionLabel(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '';
  }

  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return directions[Math.round(value / 45) % directions.length] ?? '';
}

function createRadarLayer(): L.TileLayer.WMS {
  return L.tileLayer.wms(RADAR_WMS_URL, {
    layers: 'conus_bref_qcd',
    format: 'image/png',
    transparent: true,
    opacity: 0.55,
    version: '1.3.0',
    attribution: 'NOAA/NWS Radar',
  });
}

function mergeObservationFallbacks(
  latest: NwsObservationResponse['properties'],
  recentObservations: NwsObservationResponse[],
): NwsObservationResponse['properties'] {
  const recentProperties = recentObservations.map((entry) => entry.properties);

  return {
    ...latest,
    relativeHumidity:
      latest?.relativeHumidity?.value !== null &&
      latest?.relativeHumidity?.value !== undefined
        ? latest.relativeHumidity
        : findFirstQuantitativeValue(recentProperties, 'relativeHumidity'),
    windSpeed:
      latest?.windSpeed?.value !== null && latest?.windSpeed?.value !== undefined
        ? latest.windSpeed
        : findFirstQuantitativeValue(recentProperties, 'windSpeed'),
    windDirection:
      latest?.windDirection?.value !== null &&
      latest?.windDirection?.value !== undefined
        ? latest.windDirection
        : findFirstQuantitativeValue(recentProperties, 'windDirection'),
    precipitationLastHour:
      latest?.precipitationLastHour?.value !== null &&
      latest?.precipitationLastHour?.value !== undefined
        ? latest.precipitationLastHour
        : findFirstQuantitativeValue(recentProperties, 'precipitationLastHour'),
  };
}

function findFirstQuantitativeValue(
  observations: Array<NwsObservationResponse['properties'] | undefined>,
  field: keyof Pick<
    NonNullable<NwsObservationResponse['properties']>,
    'relativeHumidity' | 'windSpeed' | 'windDirection' | 'precipitationLastHour'
  >,
): NwsQuantitativeValue | undefined {
  for (const observation of observations) {
    const candidate = observation?.[field];

    if (candidate?.value !== null && candidate?.value !== undefined) {
      return candidate;
    }
  }

  return undefined;
}

function formatClock(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
    .formatToParts(date)
    .filter((part) => part.type !== 'dayPeriod' && part.type !== 'literal')
    .map((part) => part.value)
    .join(':');
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
    .format(date)
    .replace(',', '')
    .toUpperCase()
    .replace(/^([A-Z]+)\s/, '$1 - ');
}

function formatAlertText(alert: DashboardAlert): string {
  return alert.site
    ? `${alert.title} - ${alert.site}. ${alert.message}`
    : `${alert.title} - ${alert.message}`;
}

function getMiniAlertClass(alert: DashboardAlert): string {
  if (alert.severity === 'critical' || alert.severity === 'warning') {
    return 'type-warn';
  }

  return 'type-ok';
}

function getMiniAlertMarker(alert: DashboardAlert): string {
  if (alert.severity === 'critical' || alert.severity === 'warning') {
    return '^';
  }

  return 'o';
}

function formatSourceStatus(status: SourceHealthStatus | undefined): string {
  if (status === 'healthy') {
    return 'LIVE';
  }

  if (status === 'degraded') {
    return 'DELAYED';
  }

  if (status === 'unavailable') {
    return 'DOWN';
  }

  return 'WAITING';
}

function getSourceDotClass(status: SourceHealthStatus | undefined): string {
  if (status === 'healthy') {
    return 'dot-green';
  }

  if (status === 'degraded') {
    return 'dot-yellow';
  }

  if (status === 'unavailable') {
    return 'dot-red';
  }

  return 'dot-muted';
}

function formatRelativeAge(value: string | undefined, now: Date): string {
  if (!value) {
    return '--';
  }

  const diffMs = Math.max(0, now.getTime() - new Date(value).getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const totalMinutes = Math.floor(diffMs / 60000);

  if (totalSeconds < 60) {
    return `${totalSeconds}s`;
  }

  if (totalMinutes < 60) {
    return `${totalMinutes}m`;
  }

  const hours = Math.floor(totalMinutes / 60);
  return `${hours}h`;
}

function metricTitle(title: string): string {
  switch (title) {
    case 'Open Work Orders':
      return 'Open';
    case 'Overdue Open':
      return 'Overdue';
    case 'Top Buildings':
      return 'Top Buildings';
    case 'High Priority Open':
      return 'High Priority';
    default:
      return title;
  }
}

function metricSub(title: string): string {
  switch (title) {
    case 'Open Work Orders':
      return 'WORK ORDERS';
    case 'Overdue Open':
      return 'PAST DUE DATE';
    case 'Top Buildings':
      return 'BY WORK ORDERS';
    case 'High Priority Open':
      return 'URGENT / CRITICAL';
    case 'New Today':
      return 'OPENED TODAY';
    case 'Closed Today':
      return 'COMPLETED TODAY';
    default:
      return '';
  }
}

function getMetricCardClass(title: string): string {
  switch (title) {
    case 'Open Work Orders':
      return 'card-open';
    case 'Overdue Open':
      return 'card-overdue';
    case 'Top Buildings':
      return 'card-overdue';
    case 'High Priority Open':
      return 'card-hiprio';
    case 'New Today':
      return 'card-new';
    case 'Closed Today':
      return 'card-closed';
    default:
      return '';
  }
}

function getMetricValueClass(title: string): string {
  switch (title) {
    case 'Open Work Orders':
      return 'val-open';
    case 'Overdue Open':
      return 'val-overdue';
    case 'Top Buildings':
      return 'val-overdue';
    case 'High Priority Open':
      return 'val-hiprio';
    case 'New Today':
      return 'val-new';
    case 'Closed Today':
      return 'val-closed';
    default:
      return '';
  }
}

function toneFromSourceStatus(status: SourceHealthStatus | undefined) {
  if (status === 'unavailable') {
    return 'err';
  }

  return 'ok';
}

function formatOutageNumber(value: number | undefined): string {
  return typeof value === 'number' ? value.toLocaleString('en-US') : '--';
}

function formatOutageTimestamp(value: string | undefined): string {
  if (!value) {
    return '--';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

function getOutageStatusTone(
  status: 'none' | 'limited' | 'active' | undefined,
  sourceStatus: SourceHealthStatus | undefined,
): 'normal' | 'watch' | 'action' | 'neutral' {
  if (sourceStatus === 'unavailable') {
    return 'action';
  }

  if (sourceStatus === 'degraded' || status === 'limited') {
    return 'watch';
  }

  if (status === 'active') {
    return 'action';
  }

  if (status === 'none') {
    return 'normal';
  }

  return 'neutral';
}

function formatOutagePanelState(
  status: 'none' | 'limited' | 'active' | undefined,
  sourceStatus: SourceHealthStatus | undefined,
): string {
  if (sourceStatus === 'unavailable') {
    return 'SOURCE DOWN';
  }

  if (sourceStatus === 'degraded') {
    return 'SOURCE DELAYED';
  }

  if (status === 'active') {
    return 'ACTIVE OUTAGES';
  }

  if (status === 'limited') {
    return 'LIMITED VIEW';
  }

  if (status === 'none') {
    return 'NO ACTIVE OUTAGES';
  }

  return 'WAITING';
}

function getOutageStateClass(status: SourceHealthStatus | undefined): string {
  if (status === 'healthy') {
    return 'state-live';
  }

  if (status === 'degraded') {
    return 'state-delayed';
  }

  if (status === 'unavailable') {
    return 'state-down';
  }

  return 'state-waiting';
}
