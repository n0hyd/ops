import { env } from '../../config/env.js';

export function getFmxModuleName(): string {
  return env.fmx.module;
}

export function buildFmxModulePath(resourcePath: string, moduleName = getFmxModuleName()): string {
  const normalizedModuleName = trimSlashes(moduleName);
  const normalizedResourcePath = trimSlashes(resourcePath);

  return normalizedResourcePath
    ? `/api/v1/${normalizedModuleName}-${normalizedResourcePath}`
    : `/api/v1/${normalizedModuleName}`;
}

function trimSlashes(value: string): string {
  return value.replace(/^\/+|\/+$/g, '');
}
