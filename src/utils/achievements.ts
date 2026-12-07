import { formatCurrency, formatHours } from './formatters';
import {
  calculateMonthSalary,
  summarizeMonthShifts,
  type MonthShifts,
  type SalarySettings,
} from './salaryCalculator';

export type AchievementId =
  | 'first_shift'
  | 'calibrated'
  | 'norm_completed'
  | 'first_overtime'
  | 'overtime_king'
  | 'iron_man'
  | 'marathoner'
  | 'financial_leap'
  | 'three_thousand_legend';

export type UnlockedAchievements = Partial<Record<AchievementId, string>>;

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  isLegendary?: boolean;
  imagePath?: string;
  accentFrom: string;
  accentTo: string;
}

export interface EvaluatedAchievement extends AchievementDefinition {
  unlockedAt: string | null;
  isUnlocked: boolean;
  conditionMetNow: boolean;
  progressPercent: number;
  progressLabel: string;
}

const BASE_URL =
  typeof import.meta !== 'undefined' &&
  import.meta.env &&
  typeof import.meta.env.BASE_URL === 'string'
    ? import.meta.env.BASE_URL
    : '/';

export const THREE_THOUSAND_IMAGE_PATH = `${BASE_URL}achievements/three-thousand.jpg`;

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    id: 'first_shift',
    title: 'Первая смена',
    description: 'Добавьте хотя бы 1 рабочую смену в календарь.',
    accentFrom: '#34C759',
    accentTo: '#248A3D',
  },
  {
    id: 'calibrated',
    title: 'Точный расчёт',
    description: 'Откалибруйте ставку по своему расчётному листку.',
    accentFrom: '#0A84FF',
    accentTo: '#0051D5',
  },
  {
    id: 'norm_completed',
    title: 'Норма выполнена',
    description: 'Отработайте 100% месячной нормы обычных часов.',
    accentFrom: '#30D158',
    accentTo: '#00A86B',
  },
  {
    id: 'first_overtime',
    title: 'Первые сверхурочные',
    description: 'Наберите 10 часов переработки (×1.5) за один месяц.',
    accentFrom: '#FF9F0A',
    accentTo: '#FF6B00',
  },
  {
    id: 'overtime_king',
    title: 'Король овертайма',
    description: 'Накопите 30 и более часов переработки за месяц.',
    accentFrom: '#FF5E3A',
    accentTo: '#D70015',
  },
  {
    id: 'iron_man',
    title: 'Железный человек',
    description: 'Отработайте 5 смен по 12+ часов подряд без перерыва.',
    accentFrom: '#5E5CE6',
    accentTo: '#3634A3',
  },
  {
    id: 'marathoner',
    title: 'Марафонец',
    description: 'Закройте 20 и более рабочих смен за один месяц.',
    accentFrom: '#32ADE6',
    accentTo: '#007AFF',
  },
  {
    id: 'financial_leap',
    title: 'Финансовый рывок',
    description: 'Достигните итоговой зарплаты за месяц от 3 000 BYN.',
    accentFrom: '#AF52DE',
    accentTo: '#7A28CB',
  },
  {
    id: 'three_thousand_legend',
    title: 'Я только три тысячи откладываю',
    description: 'Легендарная награда: итоговая зарплата за месяц выше 4 500 BYN.',
    isLegendary: true,
    imagePath: THREE_THOUSAND_IMAGE_PATH,
    accentFrom: '#FFD60A',
    accentTo: '#FF9F0A',
  },
];

/**
 * Computes maximum consecutive calendar days within a month where total shift hours >= 12.
 */
export function getMaxConsecutive12hShifts(shifts: MonthShifts): number {
  let currentStreak = 0;
  let maxStreak = 0;

  for (let day = 1; day <= 31; day++) {
    const entry = shifts[String(day)];
    const totalDayHours = entry
      ? Math.max(0, entry.regularHours) + Math.max(0, entry.overtimeHours)
      : 0;

    if (totalDayHours >= 12) {
      currentStreak += 1;
      if (currentStreak > maxStreak) {
        maxStreak = currentStreak;
      }
    } else {
      currentStreak = 0;
    }
  }

  return maxStreak;
}

export interface EvaluateAchievementsParams {
  shiftsByMonth: Record<string, MonthShifts>;
  settings: SalarySettings;
  unlocked: UnlockedAchievements;
  hasCalibrated: boolean;
}

export function evaluateAchievements({
  shiftsByMonth,
  settings,
  unlocked,
  hasCalibrated,
}: EvaluateAchievementsParams): EvaluatedAchievement[] {
  let maxShiftsInMonth = 0;
  let maxOvertimeInMonth = 0;
  let maxNormPercent = 0;
  let maxConsecutive12h = 0;
  let maxTotalPay = 0;

  for (const monthShifts of Object.values(shiftsByMonth)) {
    const summary = summarizeMonthShifts(monthShifts);
    const calc = calculateMonthSalary(monthShifts, settings);
    const consecutive12h = getMaxConsecutive12hShifts(monthShifts);

    if (summary.filledDaysCount > maxShiftsInMonth) {
      maxShiftsInMonth = summary.filledDaysCount;
    }
    if (summary.totalOvertimeHours > maxOvertimeInMonth) {
      maxOvertimeInMonth = summary.totalOvertimeHours;
    }
    if (calc.normProgressPercent > maxNormPercent) {
      maxNormPercent = calc.normProgressPercent;
    }
    if (consecutive12h > maxConsecutive12h) {
      maxConsecutive12h = consecutive12h;
    }
    if (calc.totalPay > maxTotalPay) {
      maxTotalPay = calc.totalPay;
    }
  }

  const calibratedDone = hasCalibrated || Boolean(settings.isCalibrated);

  return ACHIEVEMENT_DEFINITIONS.map((def) => {
    const unlockedAt = unlocked[def.id] ?? null;
    let conditionMetNow = false;
    let progressPercent = 0;
    let progressLabel = '';

    switch (def.id) {
      case 'first_shift': {
        conditionMetNow = maxShiftsInMonth >= 1;
        progressPercent = maxShiftsInMonth >= 1 ? 100 : 0;
        progressLabel = `${Math.min(1, maxShiftsInMonth)} / 1 смена`;
        break;
      }
      case 'calibrated': {
        conditionMetNow = calibratedDone;
        progressPercent = calibratedDone ? 100 : 0;
        progressLabel = calibratedDone ? 'Выполнено' : 'Не применено';
        break;
      }
      case 'norm_completed': {
        conditionMetNow = maxNormPercent >= 100;
        progressPercent = Math.min(100, Math.max(0, maxNormPercent));
        progressLabel = `${Math.min(100, Math.round(maxNormPercent))}% / 100%`;
        break;
      }
      case 'first_overtime': {
        conditionMetNow = maxOvertimeInMonth >= 10;
        progressPercent = Math.min(100, (maxOvertimeInMonth / 10) * 100);
        progressLabel = `${formatHours(Math.min(10, maxOvertimeInMonth))} / 10 ч`;
        break;
      }
      case 'overtime_king': {
        conditionMetNow = maxOvertimeInMonth >= 30;
        progressPercent = Math.min(100, (maxOvertimeInMonth / 30) * 100);
        progressLabel = `${formatHours(Math.min(30, maxOvertimeInMonth))} / 30 ч`;
        break;
      }
      case 'iron_man': {
        conditionMetNow = maxConsecutive12h >= 5;
        progressPercent = Math.min(100, (maxConsecutive12h / 5) * 100);
        progressLabel = `${Math.min(5, maxConsecutive12h)} / 5 смен подряд`;
        break;
      }
      case 'marathoner': {
        conditionMetNow = maxShiftsInMonth >= 20;
        progressPercent = Math.min(100, (maxShiftsInMonth / 20) * 100);
        progressLabel = `${Math.min(20, maxShiftsInMonth)} / 20 смен`;
        break;
      }
      case 'financial_leap': {
        conditionMetNow = maxTotalPay >= 3000;
        progressPercent = Math.min(100, (maxTotalPay / 3000) * 100);
        progressLabel = `${formatCurrency(Math.min(3000, maxTotalPay))} / 3 000 BYN`;
        break;
      }
      case 'three_thousand_legend': {
        conditionMetNow = maxTotalPay > 4500;
        progressPercent = Math.min(100, (maxTotalPay / 4500) * 100);
        progressLabel = `${formatCurrency(Math.min(4500, maxTotalPay))} / 4 500 BYN`;
        break;
      }
    }

    const isUnlocked = Boolean(unlockedAt) || conditionMetNow;

    return {
      ...def,
      unlockedAt,
      isUnlocked,
      conditionMetNow,
      progressPercent: isUnlocked ? 100 : progressPercent,
      progressLabel,
    };
  });
}
