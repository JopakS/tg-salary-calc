import type { UnlockedAchievements } from './achievements';
import {
  DEFAULT_SETTINGS,
  type MonthShifts,
  type SalarySettings,
  type ShiftEntry,
} from './salaryCalculator';
import { getTelegramWebApp, isTelegramMiniApp } from './telegram';

export const SETTINGS_KEY = 'salary_settings';
export const ACHIEVEMENTS_KEY = 'salary_achievements';
export const CLOUD_MAX_BYTES = 4096;
const CLOUD_TIMEOUT_MS = 2500;
const LOCAL_PREFIX = 'tg_salary_calc:';

export type StorageMode = 'cloud' | 'local';

interface CompactShift {
  r: number;
  o: number;
}

function getUtf8ByteLength(value: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(value).length;
  }
  return value.length * 2;
}

export function isCloudStorageAvailable(): boolean {
  const tg = getTelegramWebApp();
  if (!tg || !isTelegramMiniApp()) {
    return false;
  }
  const cloud = tg.CloudStorage;
  if (
    !cloud ||
    typeof cloud.getItem !== 'function' ||
    typeof cloud.setItem !== 'function' ||
    typeof cloud.removeItem !== 'function'
  ) {
    return false;
  }
  if (typeof tg.isVersionAtLeast === 'function') {
    return tg.isVersionAtLeast('6.9');
  }
  return true;
}

export function getStorageMode(): StorageMode {
  return isCloudStorageAvailable() ? 'cloud' : 'local';
}

function localKey(key: string): string {
  return `${LOCAL_PREFIX}${key}`;
}

function readLocal(key: string): string | null {
  try {
    return window.localStorage.getItem(localKey(key));
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string): void {
  try {
    window.localStorage.setItem(localKey(key), value);
  } catch {
    // Ignore storage quota errors in restricted webviews
  }
}

function removeLocal(key: string): void {
  try {
    window.localStorage.removeItem(localKey(key));
  } catch {
    // Ignore
  }
}

function cloudGetItem(key: string): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const cloud = getTelegramWebApp()?.CloudStorage;
    if (!cloud) {
      reject(new Error('CloudStorage unavailable'));
      return;
    }

    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('CloudStorage getItem timeout'));
      }
    }, CLOUD_TIMEOUT_MS);

    try {
      cloud.getItem(key, (error, value) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (error) {
          reject(error);
          return;
        }
        resolve(typeof value === 'string' && value.length > 0 ? value : null);
      });
    } catch (err) {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        reject(err);
      }
    }
  });
}

function cloudSetItem(key: string, value: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const cloud = getTelegramWebApp()?.CloudStorage;
    if (!cloud) {
      reject(new Error('CloudStorage unavailable'));
      return;
    }

    if (getUtf8ByteLength(value) > CLOUD_MAX_BYTES) {
      reject(
        new Error(
          `CloudStorage value for "${key}" exceeds ${CLOUD_MAX_BYTES} bytes`
        )
      );
      return;
    }

    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('CloudStorage setItem timeout'));
      }
    }, CLOUD_TIMEOUT_MS);

    try {
      cloud.setItem(key, value, (error) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    } catch (err) {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        reject(err);
      }
    }
  });
}

function cloudRemoveItem(key: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const cloud = getTelegramWebApp()?.CloudStorage;
    if (!cloud) {
      reject(new Error('CloudStorage unavailable'));
      return;
    }

    let settled = false;
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('CloudStorage removeItem timeout'));
      }
    }, CLOUD_TIMEOUT_MS);

    try {
      cloud.removeItem(key, (error) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    } catch (err) {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        reject(err);
      }
    }
  });
}

async function getRawItem(key: string): Promise<string | null> {
  if (isCloudStorageAvailable()) {
    try {
      const cloudValue = await cloudGetItem(key);
      if (cloudValue !== null) {
        writeLocal(key, cloudValue);
        return cloudValue;
      }
      return null;
    } catch {
      return readLocal(key);
    }
  }
  return readLocal(key);
}

async function setRawItem(key: string, value: string): Promise<void> {
  writeLocal(key, value);
  if (isCloudStorageAvailable()) {
    try {
      await cloudSetItem(key, value);
    } catch {
      // Fallback already persisted in localStorage
    }
  }
}

async function removeRawItem(key: string): Promise<void> {
  removeLocal(key);
  if (isCloudStorageAvailable()) {
    try {
      await cloudRemoveItem(key);
    } catch {
      // Fallback already removed from localStorage
    }
  }
}

function parseSettings(raw: string | null): SalarySettings {
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    const parsed = JSON.parse(raw) as Partial<SalarySettings>;
    const monthlyBaseSalary =
      typeof parsed.monthlyBaseSalary === 'number' &&
      Number.isFinite(parsed.monthlyBaseSalary) &&
      parsed.monthlyBaseSalary >= 0
        ? parsed.monthlyBaseSalary
        : DEFAULT_SETTINGS.monthlyBaseSalary;
    const monthlyNormHours =
      typeof parsed.monthlyNormHours === 'number' &&
      Number.isFinite(parsed.monthlyNormHours) &&
      parsed.monthlyNormHours > 0
        ? parsed.monthlyNormHours
        : DEFAULT_SETTINGS.monthlyNormHours;
    const defaultShiftHours =
      typeof parsed.defaultShiftHours === 'number' &&
      Number.isFinite(parsed.defaultShiftHours) &&
      parsed.defaultShiftHours > 0
        ? parsed.defaultShiftHours
        : DEFAULT_SETTINGS.defaultShiftHours;

    const isCalibrated = Boolean(parsed.isCalibrated);

    return {
      monthlyBaseSalary,
      monthlyNormHours,
      defaultShiftHours,
      isCalibrated,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function serializeMonthShifts(shifts: MonthShifts): string | null {
  const compact: Record<string, CompactShift> = {};
  for (const [day, entry] of Object.entries(shifts)) {
    const r = Number.isFinite(entry.regularHours)
      ? Math.max(0, Number(entry.regularHours.toFixed(2)))
      : 0;
    const o = Number.isFinite(entry.overtimeHours)
      ? Math.max(0, Number(entry.overtimeHours.toFixed(2)))
      : 0;
    if (r > 0 || o > 0) {
      compact[day] = { r, o };
    }
  }

  if (Object.keys(compact).length === 0) {
    return null;
  }

  return JSON.stringify(compact);
}

function parseMonthShifts(raw: string | null): MonthShifts {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<
      string,
      Partial<CompactShift & ShiftEntry>
    >;
    const result: MonthShifts = {};
    for (const [day, item] of Object.entries(parsed)) {
      if (!item || typeof item !== 'object') continue;
      const regularRaw =
        typeof item.r === 'number'
          ? item.r
          : typeof item.regularHours === 'number'
            ? item.regularHours
            : 0;
      const overtimeRaw =
        typeof item.o === 'number'
          ? item.o
          : typeof item.overtimeHours === 'number'
            ? item.overtimeHours
            : 0;

      const regularHours =
        Number.isFinite(regularRaw) && regularRaw > 0 ? regularRaw : 0;
      const overtimeHours =
        Number.isFinite(overtimeRaw) && overtimeRaw > 0 ? overtimeRaw : 0;

      if (regularHours > 0 || overtimeHours > 0) {
        result[day] = { regularHours, overtimeHours };
      }
    }
    return result;
  } catch {
    return {};
  }
}

export async function loadSettings(): Promise<SalarySettings> {
  const raw = await getRawItem(SETTINGS_KEY);
  return parseSettings(raw);
}

export async function saveSettings(settings: SalarySettings): Promise<void> {
  await setRawItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function loadMonthShifts(monthKey: string): Promise<MonthShifts> {
  const raw = await getRawItem(monthKey);
  return parseMonthShifts(raw);
}

export async function saveMonthShifts(
  monthKey: string,
  shifts: MonthShifts
): Promise<void> {
  const serialized = serializeMonthShifts(shifts);
  if (serialized === null) {
    await removeRawItem(monthKey);
    return;
  }
  await setRawItem(monthKey, serialized);
}

function parseAchievements(raw: string | null): UnlockedAchievements {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const result: UnlockedAchievements = {};
    for (const [id, dateValue] of Object.entries(parsed)) {
      if (typeof dateValue === 'string' && dateValue.length > 0) {
        (result as Record<string, string>)[id] = dateValue;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export async function loadAchievements(): Promise<UnlockedAchievements> {
  const raw = await getRawItem(ACHIEVEMENTS_KEY);
  return parseAchievements(raw);
}

export async function saveAchievements(
  achievements: UnlockedAchievements
): Promise<void> {
  await setRawItem(ACHIEVEMENTS_KEY, JSON.stringify(achievements));
}
