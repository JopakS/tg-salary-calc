import { describe, expect, it } from 'vitest';
import {
  calculateMonthSalary,
  calculateQuickSalary,
  calculateRates,
  calculateSalary,
  DEFAULT_SETTINGS,
  type MonthShifts,
  type SalarySettings,
} from './salaryCalculator';

describe('salaryCalculator', () => {
  it('calculates base and overtime hourly rates', () => {
    const settings: SalarySettings = {
      monthlyBaseSalary: 168000,
      monthlyNormHours: 168,
      defaultShiftHours: 8,
    };

    const rates = calculateRates(settings);
    expect(rates.hourlyRate).toBe(1000);
    expect(rates.overtimeHourlyRate).toBe(1500);
  });

  it('guards against zero or negative monthly norm hours', () => {
    const rates = calculateRates({
      monthlyBaseSalary: 100000,
      monthlyNormHours: 0,
      defaultShiftHours: 8,
    });

    expect(rates.hourlyRate).toBe(0);
    expect(rates.overtimeHourlyRate).toBe(0);

    const calc = calculateSalary(80, 10, {
      monthlyBaseSalary: 100000,
      monthlyNormHours: -5,
      defaultShiftHours: 8,
    });
    expect(calc.totalPay).toBe(0);
    expect(calc.normProgressPercent).toBe(0);
  });

  it('clamps negative hours to zero', () => {
    const calc = calculateSalary(-10, -4, DEFAULT_SETTINGS);
    expect(calc.totalRegularHours).toBe(0);
    expect(calc.totalOvertimeHours).toBe(0);
    expect(calc.totalPay).toBe(0);
  });

  it('computes month salary with regular and 1.5x overtime shifts', () => {
    const settings: SalarySettings = {
      monthlyBaseSalary: 160000,
      monthlyNormHours: 160,
      defaultShiftHours: 8,
    };
    const shifts: MonthShifts = {
      '1': { regularHours: 8, overtimeHours: 0 },
      '2': { regularHours: 8, overtimeHours: 4 },
      '3': { regularHours: 0, overtimeHours: 0 },
    };

    const calc = calculateMonthSalary(shifts, settings);
    expect(calc.totalRegularHours).toBe(16);
    expect(calc.totalOvertimeHours).toBe(4);
    expect(calc.regularPay).toBe(16000);
    expect(calc.overtimePay).toBe(6000);
    expect(calc.totalPay).toBe(22000);
    expect(calc.normProgressPercent).toBe(10);
  });

  it('computes quick calculation from shift count and defaultShiftHours', () => {
    const settings: SalarySettings = {
      monthlyBaseSalary: 110000,
      monthlyNormHours: 110,
      defaultShiftHours: 11,
    };

    const calc = calculateQuickSalary(10, 2.5, settings);
    expect(calc.totalRegularHours).toBe(110);
    expect(calc.totalOvertimeHours).toBe(2.5);
    expect(calc.regularPay).toBe(110000);
    expect(calc.overtimePay).toBe(3750);
    expect(calc.totalPay).toBe(113750);
    expect(calc.normProgressPercent).toBe(100);
  });
});
