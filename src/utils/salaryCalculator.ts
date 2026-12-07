export interface SalarySettings {
  monthlyBaseSalary: number;
  monthlyNormHours: number;
  defaultShiftHours: number;
  isCalibrated?: boolean;
}

export interface ShiftEntry {
  regularHours: number;
  overtimeHours: number;
}

/**
 * Keys are day-of-month strings: "1" .. "31".
 */
export type MonthShifts = Record<string, ShiftEntry>;

export interface SalaryRates {
  hourlyRate: number;
  overtimeHourlyRate: number;
}

export interface SalaryCalculation {
  hourlyRate: number;
  overtimeHourlyRate: number;
  totalRegularHours: number;
  totalOvertimeHours: number;
  totalHours: number;
  regularPay: number;
  overtimePay: number;
  totalPay: number;
  normHours: number;
  normProgressPercent: number;
}

export const OVERTIME_MULTIPLIER = 1.5;

export const DEFAULT_SETTINGS: SalarySettings = {
  monthlyBaseSalary: 2500,
  monthlyNormHours: 168,
  defaultShiftHours: 8,
  isCalibrated: false,
};

function sanitizeNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

export function calculateRates(settings: SalarySettings): SalaryRates {
  const baseSalary = sanitizeNonNegative(settings.monthlyBaseSalary);
  const normHours = sanitizeNonNegative(settings.monthlyNormHours);

  const hourlyRate = normHours > 0 ? baseSalary / normHours : 0;
  const overtimeHourlyRate = hourlyRate * OVERTIME_MULTIPLIER;

  return {
    hourlyRate,
    overtimeHourlyRate,
  };
}

export function calculateSalary(
  regularHours: number,
  overtimeHours: number,
  settings: SalarySettings
): SalaryCalculation {
  const totalRegularHours = sanitizeNonNegative(regularHours);
  const totalOvertimeHours = sanitizeNonNegative(overtimeHours);
  const normHours = sanitizeNonNegative(settings.monthlyNormHours);

  const { hourlyRate, overtimeHourlyRate } = calculateRates(settings);

  const regularPay = totalRegularHours * hourlyRate;
  const overtimePay = totalOvertimeHours * overtimeHourlyRate;
  const totalPay = regularPay + overtimePay;
  const totalHours = totalRegularHours + totalOvertimeHours;
  const normProgressPercent =
    normHours > 0 ? (totalRegularHours / normHours) * 100 : 0;

  return {
    hourlyRate,
    overtimeHourlyRate,
    totalRegularHours,
    totalOvertimeHours,
    totalHours,
    regularPay,
    overtimePay,
    totalPay,
    normHours,
    normProgressPercent,
  };
}

export function summarizeMonthShifts(shifts: MonthShifts): {
  totalRegularHours: number;
  totalOvertimeHours: number;
  filledDaysCount: number;
} {
  let totalRegularHours = 0;
  let totalOvertimeHours = 0;
  let filledDaysCount = 0;

  for (const entry of Object.values(shifts)) {
    const reg = sanitizeNonNegative(entry.regularHours);
    const ot = sanitizeNonNegative(entry.overtimeHours);
    if (reg > 0 || ot > 0) {
      totalRegularHours += reg;
      totalOvertimeHours += ot;
      filledDaysCount += 1;
    }
  }

  return {
    totalRegularHours,
    totalOvertimeHours,
    filledDaysCount,
  };
}

export function calculateMonthSalary(
  shifts: MonthShifts,
  settings: SalarySettings
): SalaryCalculation {
  const { totalRegularHours, totalOvertimeHours } = summarizeMonthShifts(shifts);
  return calculateSalary(totalRegularHours, totalOvertimeHours, settings);
}

export function calculateQuickSalary(
  regularShiftsCount: number,
  overtimeHours: number,
  settings: SalarySettings
): SalaryCalculation {
  const shifts = sanitizeNonNegative(regularShiftsCount);
  const shiftHours = sanitizeNonNegative(settings.defaultShiftHours);
  const totalRegularHours = shifts * shiftHours;

  return calculateSalary(totalRegularHours, overtimeHours, settings);
}

export interface CalibrationInput {
  factTotalPay: number;
  factRegularHours: number;
  factOvertimeHours: number;
  currentBaseSalary: number;
}

export interface CalibrationResult {
  effectiveHours: number;
  calibratedHourlyRate: number;
  calibratedNormHours: number;
  isValid: boolean;
}

export function calibrateRate(input: CalibrationInput): CalibrationResult {
  const factTotalPay = sanitizeNonNegative(input.factTotalPay);
  const factRegularHours = sanitizeNonNegative(input.factRegularHours);
  const factOvertimeHours = sanitizeNonNegative(input.factOvertimeHours);
  const currentBaseSalary = sanitizeNonNegative(input.currentBaseSalary);

  const effectiveHours =
    factRegularHours + factOvertimeHours * OVERTIME_MULTIPLIER;
  const calibratedHourlyRate =
    effectiveHours > 0 ? factTotalPay / effectiveHours : 0;
  const calibratedNormHours =
    calibratedHourlyRate > 0 ? currentBaseSalary / calibratedHourlyRate : 0;

  return {
    effectiveHours,
    calibratedHourlyRate,
    calibratedNormHours,
    isValid:
      effectiveHours > 0 &&
      calibratedHourlyRate > 0 &&
      calibratedNormHours > 0,
  };
}
