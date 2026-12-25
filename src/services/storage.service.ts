import { logger } from '@/utils/logger';

const PREFIX = 'frequency:';

/** Reads saved JSON. Returns null when nothing usable is stored, so callers can fall back. */
export function loadJson<T>(key: string, isValid: (value: unknown) => value is T): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return null;
    const value: unknown = JSON.parse(raw);
    if (isValid(value)) return value;
    logger.warn(`Ignoring saved "${key}" because its shape is out of date.`);
  } catch (error) {
    logger.warn(`Could not read saved "${key}".`, error);
  }
  return null;
}

/** Saves JSON. The game still works without storage, it just can't resume after a refresh. */
export function saveJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (error) {
    logger.warn(`Could not save "${key}".`, error);
  }
}

/** Removes a saved entry. */
export function removeSaved(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch (error) {
    logger.warn(`Could not remove saved "${key}".`, error);
  }
}

/** Narrows an unknown value to a plain object before its fields are checked. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
