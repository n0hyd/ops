import { env } from '../../config/env.js';

type FmxQueryValue = string | number | boolean | null | undefined;

export type FmxQueryParams = Record<string, FmxQueryValue | FmxQueryValue[]>;

export interface FmxRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  query?: FmxQueryParams;
  headers?: HeadersInit;
  body?: unknown;
}

export interface FmxApiResponse<T> {
  data: T;
  headers: Headers;
  status: number;
}

interface FmxClientConfig {
  baseUrl: string;
  apiEmail: string;
  apiPassword: string;
}

export class FmxApiError extends Error {
  readonly status: number;
  readonly statusText: string;
  readonly responseBody: string;

  constructor(message: string, options: { status: number; statusText: string; responseBody: string }) {
    super(message);
    this.name = 'FmxApiError';
    this.status = options.status;
    this.statusText = options.statusText;
    this.responseBody = options.responseBody;
  }
}

export class FmxConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FmxConfigurationError';
  }
}

export class FmxClient {
  private readonly baseUrl: URL;
  private readonly authHeader: string;

  constructor(config: FmxClientConfig) {
    this.baseUrl = new URL(normalizeBaseUrl(config.baseUrl));
    this.authHeader = buildBasicAuthHeader(config.apiEmail, config.apiPassword);
  }

  async request<T>(options: FmxRequestOptions): Promise<FmxApiResponse<T>> {
    const url = buildRequestUrl(this.baseUrl, options.path, options.query);
    const response = await fetch(url, {
      method: options.method ?? 'GET',
      headers: this.buildHeaders(options.headers, options.body),
      body: serializeRequestBody(options.body),
    });

    if (!response.ok) {
      const responseBody = await response.text();

      throw new FmxApiError(`FMX request failed with ${response.status} ${response.statusText}`, {
        status: response.status,
        statusText: response.statusText,
        responseBody,
      });
    }

    return {
      data: (await parseJsonResponse<T>(response)) as T,
      headers: response.headers,
      status: response.status,
    };
  }

  get<T>(
    path: string,
    options?: Omit<FmxRequestOptions, 'method' | 'path'>,
  ): Promise<FmxApiResponse<T>> {
    return this.request<T>({
      ...options,
      method: 'GET',
      path,
    });
  }

  private buildHeaders(headers: HeadersInit | undefined, body: unknown): Headers {
    const requestHeaders = new Headers(headers);

    requestHeaders.set('Authorization', this.authHeader);
    requestHeaders.set('Accept', 'application/json');

    if (body !== undefined && !requestHeaders.has('Content-Type')) {
      requestHeaders.set('Content-Type', 'application/json');
    }

    return requestHeaders;
  }
}

export function createFmxClient(): FmxClient {
  if (!env.fmx.baseUrl) {
    throw new FmxConfigurationError('FMX_BASE_URL is required to use the FMX client.');
  }

  if (!env.fmx.apiEmail) {
    throw new FmxConfigurationError('FMX_API_EMAIL is required to use the FMX client.');
  }

  if (!env.fmx.apiPassword) {
    throw new FmxConfigurationError('FMX_API_PASSWORD is required to use the FMX client.');
  }

  return new FmxClient({
    baseUrl: env.fmx.baseUrl,
    apiEmail: env.fmx.apiEmail,
    apiPassword: env.fmx.apiPassword,
  });
}

function buildBasicAuthHeader(email: string, password: string): string {
  const credentials = Buffer.from(`${email}:${password}`).toString('base64');

  return `Basic ${credentials}`;
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
}

function buildRequestUrl(baseUrl: URL, path: string, query: FmxQueryParams | undefined): URL {
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  const url = new URL(normalizedPath, baseUrl);

  if (!query) {
    return url;
  }

  for (const [key, value] of Object.entries(query)) {
    appendQueryValue(url.searchParams, key, value);
  }

  return url;
}

function appendQueryValue(
  searchParams: URLSearchParams,
  key: string,
  value: FmxQueryValue | FmxQueryValue[],
): void {
  if (Array.isArray(value)) {
    for (const item of value) {
      appendQueryValue(searchParams, key, item);
    }

    return;
  }

  if (value === undefined || value === null) {
    return;
  }

  searchParams.append(key, String(value));
}

function serializeRequestBody(body: unknown): BodyInit | undefined {
  if (body === undefined) {
    return undefined;
  }

  return JSON.stringify(body);
}

async function parseJsonResponse<T>(response: Response): Promise<T | undefined> {
  if (response.status === 204) {
    return undefined;
  }

  const responseText = await response.text();

  if (!responseText) {
    return undefined;
  }

  return JSON.parse(responseText) as T;
}
