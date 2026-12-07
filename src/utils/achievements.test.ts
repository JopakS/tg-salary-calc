import { describe, expect, it } from 'vitest';
import {
  evaluateAchievements,
  getMaxConsecutive12hShifts,
} from './achievements';
import type { MonthShifts, SalarySettings } from './salaryCalculator';

const TEST_SETTINGS: SalarySettings = {
  monthlyBaseSalary: 2500,
  monthlyNormHours: 100,
  defaultShiftHours: 8,
  isCalibrated: false,
};

describe('achievements', () => {
  it('detects 5 consecutive 12h shifts and breaks streak on gap', () => {
    const withGap: MonthShifts = {
      '1': { regularHours: 8, overtimeHours: 4 },
      '2': { regularHours: 8, overtimeHours: 4 },
      '3': { regularHours: 8, overtimeHours: 4 },
      '4': { regularHours: 8, overtimeHours: 4 },
      // day 5 missing
      '6': { regularHours: 8, overtimeHours: 4 },
    };
    expect(getMaxConsecutive12hShifts(withGap)).toBe(4);

    const fiveInRow: MonthShifts = {
      ...withGap,
      '5': { regularHours: 12, overtimeHours: 0 },
    };
    expect(getMaxConsecutive12hShifts(fiveInRow)).toBe(6);
  });

  it('unlocks all 9 achievements when thresholds are met', () => {
    const shifts: MonthShifts = {};
    // 20 shifts of 8h regular + 2h overtime (each shift 10h, first 5 shifts 12h)
    for (let day = 1; day <= 20; day++) {
      shifts[String(day)] =
        day <= 5
          ? { regularHours: 8, overtimeHours: 4 }
          : { regularHours: 8, overtimeHours: 1 };
    }
    // Total regular = 160h -> 160% of norm (100h), Total overtime = 20 + 15 = 35h
    // Hourly rate = 25 BYN/h -> regular = 4000 BYN, overtime = 35 * 37.5 = 1312.5 -> total = 5312.5 BYN

    const evaluated = evaluateAchievements({
      shiftsByMonth: { shifts_2026_12: shifts },
      settings: { ...TEST_SETTINGS, isCalibrated: true },
      unlocked: {},
      hasCalibrated: true,
    });

    expect(evaluated).toHaveLength(9);
    for (const item of evaluated) {
      expect(item.conditionMetNow).toBe(true);
      expect(item.isUnlocked).toBe(true);
    }
  });

  it('requires strictly > 4500 BYN for legendary achievement #9', () => {
    // 100 regular hours * 45 BYN = 4500 BYN exactly
    const settings: SalarySettings = {
      monthlyBaseSalary: 4500,
      monthlyNormHours: 100,
      defaultShiftHours: 8,
    };
    const exact4500: MonthShifts = {
      '1': { regularHours: 100, overtimeHours: 0 },
    };

    const evalExact = evaluateAchievements({
      shiftsByMonth: { shifts_2026_12: exact4500 },
      settings,
      unlocked: {},
      hasCalibrated: false,
    });
    const legendExact = evalExact.find(
      (a) => a.id === 'three_thousand_legend'
    )!;
    expect(legendExact.conditionMetNow).toBe(false);

    const over4500: MonthShifts = {
      '1': { regularHours: 100, overtimeHours: 1 },
    };
    const evalOver = evaluateAchievements({
      shiftsByMonth: { shifts_2026_12: over4500 },
      settings,
      unlocked: {},
      hasCalibrated: false,
    });
    const legendOver = evalOver.find((a) => a.id === 'three_thousand_legend')!;
    expect(legendOver.conditionMetNow).toBe(true);
  });
});
