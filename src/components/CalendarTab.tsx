import { useMemo, useState } from 'react';
import { CalendarCheck2, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import {
  formatHours,
  formatMonthYear,
  getDaysInMonth,
  getMondayFirstOffset,
  WEEKDAY_SHORT_NAMES,
} from '../utils/formatters';
import {
  calculateMonthSalary,
  summarizeMonthShifts,
  type MonthShifts,
  type SalarySettings,
  type ShiftEntry,
} from '../utils/salaryCalculator';
import { hapticImpact, hapticSelection } from '../utils/telegram';
import { IosConfirmModal } from './IosConfirmModal';
import { SalarySummaryCard } from './SalarySummaryCard';
import { ShiftBottomSheet } from './ShiftBottomSheet';

interface CalendarTabProps {
  year: number;
  monthIndex: number;
  shifts: MonthShifts;
  settings: SalarySettings;
  isLoadingMonth: boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onGoToToday: () => void;
  onSetDayShift: (day: number, shift: ShiftEntry) => void;
  onClearDay: (day: number) => void;
  onFillWorkweek: () => void;
  onClearMonth: () => void;
}

export function CalendarTab({
  year,
  monthIndex,
  shifts,
  settings,
  isLoadingMonth,
  onPrevMonth,
  onNextMonth,
  onGoToToday,
  onSetDayShift,
  onClearDay,
  onFillWorkweek,
  onClearMonth,
}: CalendarTabProps) {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [confirmAction, setConfirmAction] = useState<
    'fill' | 'clear' | null
  >(null);

  const now = new Date();
  const isCurrentMonth =
    now.getFullYear() === year && now.getMonth() === monthIndex;
  const todayDay = isCurrentMonth ? now.getDate() : -1;

  const calculation = useMemo(
    () => calculateMonthSalary(shifts, settings),
    [shifts, settings]
  );

  const { filledDaysCount } = useMemo(
    () => summarizeMonthShifts(shifts),
    [shifts]
  );

  const daysInMonth = getDaysInMonth(year, monthIndex);
  const leadingEmpty = getMondayFirstOffset(year, monthIndex);

  const handleDayTap = (day: number) => {
    hapticImpact('light');
    setSelectedDay(day);
  };

  const handleFillWorkweekRequest = () => {
    hapticImpact('light');
    if (filledDaysCount > 0) {
      setConfirmAction('fill');
      return;
    }
    onFillWorkweek();
  };

  const handleClearMonthRequest = () => {
    hapticImpact('light');
    setConfirmAction('clear');
  };

  const defaultShiftLabel =
    settings.defaultShiftHours === 8
      ? 'Заполнить пятидневку (Пн–Пт по 8 ч)'
      : `Заполнить пятидневку (Пн–Пт по ${formatHours(settings.defaultShiftHours)} ч)`;

  return (
    <div className="space-y-4">
      <SalarySummaryCard
        title="Итого за выбранный месяц"
        subtitle={
          filledDaysCount > 0 ? `${filledDaysCount} дн.` : undefined
        }
        calculation={calculation}
      />

      {/* Apple Calendar Card */}
      <section
        className="mx-4 rounded-2xl p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
        style={{ backgroundColor: 'var(--ios-card)' }}
      >
        {/* Month navigation */}
        <div className="flex items-center justify-between px-1 pb-3">
          <button
            type="button"
            onClick={() => {
              hapticSelection();
              onPrevMonth();
            }}
            aria-label="Предыдущий месяц"
            className="w-9 h-9 rounded-full flex items-center justify-center active:opacity-50 transition-opacity"
            style={{
              backgroundColor: 'var(--ios-fill-tertiary)',
              color: 'var(--ios-blue)',
            }}
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={2.2} />
          </button>

          <div className="flex items-center gap-2">
            <h2
              className="text-[17px] leading-[22px] font-semibold tracking-[-0.3px]"
              style={{ color: 'var(--ios-text)' }}
            >
              {formatMonthYear(year, monthIndex)}
            </h2>
            {!isCurrentMonth ? (
              <button
                type="button"
                onClick={() => {
                  hapticSelection();
                  onGoToToday();
                }}
                className="px-2 py-0.5 rounded-full text-[11px] font-semibold active:opacity-60"
                style={{
                  backgroundColor: 'rgba(0, 122, 255, 0.14)',
                  color: 'var(--ios-blue)',
                }}
              >
                Сегодня
              </button>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => {
              hapticSelection();
              onNextMonth();
            }}
            aria-label="Следующий месяц"
            className="w-9 h-9 rounded-full flex items-center justify-center active:opacity-50 transition-opacity"
            style={{
              backgroundColor: 'var(--ios-fill-tertiary)',
              color: 'var(--ios-blue)',
            }}
          >
            <ChevronRight className="w-5 h-5" strokeWidth={2.2} />
          </button>
        </div>

        {/* Weekday header */}
        <div className="grid grid-cols-7 mb-1.5">
          {WEEKDAY_SHORT_NAMES.map((dayName, idx) => {
            const isWeekend = idx >= 5;
            return (
              <div
                key={dayName}
                className="text-center text-[11px] font-semibold uppercase tracking-[0.2px] py-1"
                style={{
                  color: isWeekend
                    ? 'var(--ios-red)'
                    : 'var(--ios-secondary)',
                  opacity: isWeekend ? 0.85 : 1,
                }}
              >
                {dayName}
              </div>
            );
          })}
        </div>

        {/* Days Grid */}
        <div
          className={`grid grid-cols-7 gap-1 transition-opacity duration-150 ${
            isLoadingMonth ? 'opacity-60' : 'opacity-100'
          }`}
        >
          {Array.from({ length: leadingEmpty }).map((_, index) => (
            <div key={`empty-${index}`} className="h-[52px]" />
          ))}

          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const shift = shifts[String(day)];
            const hasShift = Boolean(
              shift && (shift.regularHours > 0 || shift.overtimeHours > 0)
            );
            const hasOvertime = Boolean(shift && shift.overtimeHours > 0);
            const isToday = day === todayDay;

            const colIndex = (leadingEmpty + day - 1) % 7;
            const isWeekend = colIndex >= 5;

            let badgeLabel = '';
            if (hasShift && shift) {
              if (shift.overtimeHours > 0 && shift.regularHours > 0) {
                badgeLabel = `${formatHours(shift.regularHours)}+${formatHours(shift.overtimeHours)}ч`;
              } else if (shift.overtimeHours > 0) {
                badgeLabel = `+${formatHours(shift.overtimeHours)}ч`;
              } else {
                badgeLabel = `${formatHours(shift.regularHours)}ч`;
              }
            }

            return (
              <button
                key={day}
                type="button"
                onClick={() => handleDayTap(day)}
                className="h-[52px] rounded-xl flex flex-col items-center justify-between py-1.5 px-0.5 transition-transform active:scale-95"
                style={{
                  backgroundColor: hasShift
                    ? hasOvertime
                      ? 'rgba(255, 149, 0, 0.12)'
                      : 'rgba(0, 122, 255, 0.10)'
                    : 'transparent',
                }}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[14px] leading-none tabular-nums ${
                    isToday ? 'font-bold text-white' : 'font-medium'
                  }`}
                  style={{
                    backgroundColor: isToday
                      ? 'var(--ios-blue)'
                      : 'transparent',
                    color: isToday
                      ? '#FFFFFF'
                      : isWeekend
                        ? 'var(--ios-secondary)'
                        : 'var(--ios-text)',
                  }}
                >
                  {day}
                </span>

                {hasShift ? (
                  <span
                    className="max-w-full px-1 py-[2px] rounded-[5px] text-[10px] leading-[11px] font-semibold text-white tabular-nums truncate"
                    style={{
                      backgroundColor: hasOvertime
                        ? 'var(--ios-orange)'
                        : 'var(--ios-blue)',
                    }}
                  >
                    {badgeLabel}
                  </span>
                ) : (
                  <span className="h-[15px]" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Actions under Calendar */}
      <div className="mx-4 space-y-2.5">
        <button
          type="button"
          onClick={handleFillWorkweekRequest}
          className="w-full min-h-[48px] px-4 py-3 rounded-2xl flex items-center justify-center gap-2 text-[15px] font-semibold active:opacity-70 transition-opacity shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          style={{
            backgroundColor: 'var(--ios-card)',
            color: 'var(--ios-blue)',
          }}
        >
          <CalendarCheck2 className="w-[18px] h-[18px] shrink-0" />
          <span className="text-center">{defaultShiftLabel}</span>
        </button>

        {filledDaysCount > 0 ? (
          <button
            type="button"
            onClick={handleClearMonthRequest}
            className="w-full h-[44px] px-4 rounded-2xl flex items-center justify-center gap-2 text-[14px] font-medium active:opacity-70 transition-opacity"
            style={{
              backgroundColor: 'var(--ios-card)',
              color: 'var(--ios-red)',
            }}
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>Очистить месяц</span>
          </button>
        ) : null}
      </div>

      {/* Day shift selector Bottom Sheet */}
      <ShiftBottomSheet
        open={selectedDay !== null}
        year={year}
        monthIndex={monthIndex}
        day={selectedDay}
        currentShift={selectedDay !== null ? shifts[String(selectedDay)] : undefined}
        settings={settings}
        onSelectShift={onSetDayShift}
        onClearDay={onClearDay}
        onClose={() => setSelectedDay(null)}
      />

      {/* iOS Confirmation Alert */}
      <IosConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction === 'fill'
            ? 'Заполнить пятидневку?'
            : 'Очистить весь месяц?'
        }
        message={
          confirmAction === 'fill'
            ? `В этом месяце уже есть заполненные смены (${filledDaysCount}). Заменить их графиком Пн–Пт по ${formatHours(settings.defaultShiftHours)} ч?`
            : `Все записи смен за ${formatMonthYear(year, monthIndex).toLowerCase()} будут удалены.`
        }
        confirmLabel={confirmAction === 'fill' ? 'Заполнить' : 'Очистить'}
        destructive={confirmAction === 'clear'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction === 'fill') {
            onFillWorkweek();
          } else if (confirmAction === 'clear') {
            onClearMonth();
          }
          setConfirmAction(null);
        }}
      />
    </div>
  );
}
