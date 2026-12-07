const MONTH_NAMES_NOMINATIVE = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

const MONTH_NAMES_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

export const WEEKDAY_SHORT_NAMES = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const integerCurrencyFormatter = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 0,
});

const decimalCurrencyFormatter = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) {
    return '0 BYN';
  }
  const roundedKopecks = Math.round(amount * 100);
  const normalized = roundedKopecks / 100;
  if (roundedKopecks % 100 === 0) {
    return `${integerCurrencyFormatter.format(normalized)} BYN`;
  }
  return `${decimalCurrencyFormatter.format(normalized)} BYN`;
}

export function formatRate(amount: number): string {
  if (!Number.isFinite(amount)) {
    return '0,00 BYN';
  }
  return `${decimalCurrencyFormatter.format(amount)} BYN`;
}

export function formatHours(hours: number): string {
  if (!Number.isFinite(hours)) {
    return '0';
  }
  const clean = Number(hours.toFixed(2));
  return String(clean);
}

/**
 * Storage key per month, e.g. shifts_2026_12
 */
export function getMonthKey(year: number, monthIndex: number): string {
  const month = String(monthIndex + 1).padStart(2, '0');
  return `shifts_${year}_${month}`;
}

export function formatMonthYear(year: number, monthIndex: number): string {
  const name = MONTH_NAMES_NOMINATIVE[monthIndex] ?? '';
  return `${name} ${year}`;
}

/**
 * Example: "7 декабря, Пн"
 */
export function formatDaySheetTitle(
  year: number,
  monthIndex: number,
  day: number
): string {
  const date = new Date(year, monthIndex, day);
  const mondayFirstIndex = (date.getDay() + 6) % 7;
  const weekday = WEEKDAY_SHORT_NAMES[mondayFirstIndex] ?? '';
  const monthGenitive = MONTH_NAMES_GENITIVE[monthIndex] ?? '';
  return `${day} ${monthGenitive}, ${weekday}`;
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

/**
 * Returns number of leading empty cells (0 = Monday, 6 = Sunday).
 */
export function getMondayFirstOffset(year: number, monthIndex: number): number {
  const dayOfWeek = new Date(year, monthIndex, 1).getDay();
  return (dayOfWeek + 6) % 7;
}

const achievementDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function formatAchievementDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return achievementDateFormatter.format(parsed);
}
