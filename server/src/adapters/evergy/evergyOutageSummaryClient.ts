import { env } from '../../config/env.js';

export interface EvergyOutageSummaryResponse<T> {
  data: T;
  status: number;
}

export class EvergyOutageSummaryFetchError extends Error {
  readonly status?: number;
  readonly statusText?: string;
  readonly responseBody?: string;

  constructor(
    message: string,
    options: { status?: number; statusText?: string; responseBody?: string } = {},
  ) {
    super(message);
    this.name = 'EvergyOutageSummaryFetchError';
    this.status = options.status;
    this.statusText = options.statusText;
    this.responseBody = options.responseBody;
  }
}

export class EvergyOutageSummaryParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EvergyOutageSummaryParseError';
  }
}

export async function fetchEvergyOutageSummaryJson<T>(): Promise<EvergyOutageSummaryResponse<T>> {
  let response: Response;

  try {
    response = await fetch(env.evergy.summaryUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });
  } catch (error) {
    throw new EvergyOutageSummaryFetchError('Evergy outage summary request failed.', {
      responseBody: error instanceof Error ? error.message : String(error),
    });
  }

  if (!response.ok) {
    const responseBody = await response.text();

    throw new EvergyOutageSummaryFetchError(
      `Evergy outage summary request failed with ${response.status} ${response.statusText}`,
      {
        status: response.status,
        statusText: response.statusText,
        responseBody,
      },
    );
  }

  return {
    data: (await parseJsonResponse<T>(response)) as T,
    status: response.status,
  };
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const responseText = await response.text();

  if (!responseText) {
    throw new EvergyOutageSummaryParseError('Evergy outage summary response was empty.');
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    throw new EvergyOutageSummaryParseError('Evergy outage summary response was not valid JSON.');
  }
}
