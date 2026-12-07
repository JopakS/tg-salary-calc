import { useMemo } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { formatHours, formatRate } from '../utils/formatters';
import {
  calculateQuickSalary,
  type SalarySettings,
} from '../utils/salaryCalculator';
import { hapticImpact } from '../utils/telegram';
import { IosStepper } from './IosStepper';
import { SalarySummaryCard } from './SalarySummaryCard';

interface QuickCalcTabProps {
  regularShifts: number;
  overtimeHours: number;
  settings: SalarySettings;
  onChangeRegularShifts: (shifts: number) => void;
  onChangeOvertimeHours: (hours: number) => void;
}

export function QuickCalcTab({
  regularShifts,
  overtimeHours,
  settings,
  onChangeRegularShifts,
  onChangeOvertimeHours,
}: QuickCalcTabProps) {
  const calculation = useMemo(
    () => calculateQuickSalary(regularShifts, overtimeHours, settings),
    [regularShifts, overtimeHours, settings]
  );

  const normShiftsEstimate =
    settings.defaultShiftHours > 0
      ? Math.round(settings.monthlyNormHours / settings.defaultShiftHours)
      : 0;

  return (
    <div className="space-y-4">
      <SalarySummaryCard
        title="Быстрый расчёт"
        subtitle={`${formatHours(regularShifts)} смен`}
        calculation={calculation}
      />

      {/* Inset Grouped Controls */}
      <div className="mx-4">
        <div
          className="px-4 pb-1.5 text-[12px] font-medium uppercase tracking-[0.4px]"
          style={{ color: 'var(--ios-secondary)' }}
        >
          Отработано
        </div>

        <div
          className="rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          style={{ backgroundColor: 'var(--ios-card)' }}
        >
          {/* Regular shifts stepper */}
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div
                className="text-[16px] leading-[21px] font-medium"
                style={{ color: 'var(--ios-text)' }}
              >
                Обычных смен
              </div>
              <div
                className="text-[13px] leading-[18px] mt-0.5 tabular-nums"
                style={{ color: 'var(--ios-secondary)' }}
              >
                {formatHours(regularShifts)} ×{' '}
                {formatHours(settings.defaultShiftHours)} ч ={' '}
                {formatHours(calculation.totalRegularHours)} ч
              </div>
            </div>

            <IosStepper
              value={regularShifts}
              onChange={onChangeRegularShifts}
              step={1}
              min={0}
              max={62}
              inputMode="numeric"
              ariaLabel="Отработано обычных смен"
            />
          </div>

          <div className="ios-hairline ml-4" />

          {/* Overtime hours stepper */}
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div
                className="text-[16px] leading-[21px] font-medium"
                style={{ color: 'var(--ios-text)' }}
              >
                Переработки (×1.5)
              </div>
              <div
                className="text-[13px] leading-[18px] mt-0.5 tabular-nums"
                style={{ color: 'var(--ios-secondary)' }}
              >
                {formatRate(calculation.overtimeHourlyRate)} / ч
              </div>
            </div>

            <IosStepper
              value={overtimeHours}
              onChange={onChangeOvertimeHours}
              step={0.5}
              min={0}
              max={300}
              inputMode="decimal"
              ariaLabel="Часы переработки"
            />
          </div>
        </div>
      </div>

      {/* Helper actions */}
      <div className="mx-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            hapticImpact('light');
            onChangeRegularShifts(normShiftsEstimate);
            onChangeOvertimeHours(0);
          }}
          className="h-[44px] px-3 rounded-2xl flex items-center justify-center gap-1.5 text-[14px] font-semibold active:opacity-70 transition-opacity shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          style={{
            backgroundColor: 'var(--ios-card)',
            color: 'var(--ios-blue)',
          }}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span className="truncate tabular-nums">
            Норма ({normShiftsEstimate} см.)
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            hapticImpact('light');
            onChangeRegularShifts(0);
            onChangeOvertimeHours(0);
          }}
          className="h-[44px] px-3 rounded-2xl flex items-center justify-center gap-1.5 text-[14px] font-medium active:opacity-70 transition-opacity shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          style={{
            backgroundColor: 'var(--ios-card)',
            color: 'var(--ios-red)',
          }}
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>Сбросить</span>
        </button>
      </div>
    </div>
  );
}
