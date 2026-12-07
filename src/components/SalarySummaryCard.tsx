import { formatCurrency, formatHours } from '../utils/formatters';
import type { SalaryCalculation } from '../utils/salaryCalculator';

interface SalarySummaryCardProps {
  title: string;
  subtitle?: string;
  calculation: SalaryCalculation;
}

export function SalarySummaryCard({
  title,
  subtitle,
  calculation,
}: SalarySummaryCardProps) {
  const {
    totalPay,
    regularPay,
    overtimePay,
    totalRegularHours,
    totalOvertimeHours,
    normHours,
    normProgressPercent,
  } = calculation;

  const clampedBarPercent = Math.min(100, Math.max(0, normProgressPercent));
  const isNormReached = normHours > 0 && totalRegularHours >= normHours;

  return (
    <section
      className="mx-4 rounded-2xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      style={{ backgroundColor: 'var(--ios-card)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-[13px] font-medium tracking-[-0.08px]"
          style={{ color: 'var(--ios-secondary)' }}
        >
          {title}
        </span>
        {subtitle ? (
          <span
            className="text-[12px] font-medium px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: 'var(--ios-fill-tertiary)',
              color: 'var(--ios-secondary)',
            }}
          >
            {subtitle}
          </span>
        ) : null}
      </div>

      <div
        className="mt-1 text-[32px] leading-[38px] font-bold tracking-[-0.4px] tabular-nums"
        style={{ color: 'var(--ios-text)' }}
      >
        {formatCurrency(totalPay)}
      </div>

      {/* Breakdown rows */}
      <div className="mt-3.5 space-y-2">
        <div className="flex items-center justify-between text-[14px] leading-[20px]">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: 'var(--ios-blue)' }}
            />
            <span style={{ color: 'var(--ios-text)' }}>Обычные часы</span>
            <span
              className="tabular-nums text-[13px]"
              style={{ color: 'var(--ios-secondary)' }}
            >
              ({formatHours(totalRegularHours)} ч)
            </span>
          </div>
          <span
            className="font-semibold tabular-nums shrink-0"
            style={{ color: 'var(--ios-text)' }}
          >
            {formatCurrency(regularPay)}
          </span>
        </div>

        <div className="flex items-center justify-between text-[14px] leading-[20px]">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: 'var(--ios-orange)' }}
            />
            <span style={{ color: 'var(--ios-text)' }}>Переработки ×1.5</span>
            <span
              className="tabular-nums text-[13px]"
              style={{ color: 'var(--ios-secondary)' }}
            >
              ({formatHours(totalOvertimeHours)} ч)
            </span>
          </div>
          <span
            className="font-semibold tabular-nums shrink-0"
            style={{
              color:
                totalOvertimeHours > 0
                  ? 'var(--ios-orange)'
                  : 'var(--ios-secondary)',
            }}
          >
            {formatCurrency(overtimePay)}
          </span>
        </div>
      </div>

      {/* Monthly norm progress bar */}
      <div className="mt-4 pt-3">
        <div className="ios-hairline mb-3" />
        <div className="flex items-center justify-between text-[12px] leading-[16px] mb-1.5">
          <span style={{ color: 'var(--ios-secondary)' }}>
            Норма месяца ({Math.round(normProgressPercent)}%)
          </span>
          <span
            className="font-semibold tabular-nums"
            style={{
              color: isNormReached ? 'var(--ios-green)' : 'var(--ios-text)',
            }}
          >
            {formatHours(totalRegularHours)} / {formatHours(normHours)} ч
          </span>
        </div>
        <div
          className="h-2 w-full rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--ios-fill-tertiary)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{
              width: `${clampedBarPercent}%`,
              backgroundColor: isNormReached
                ? 'var(--ios-green)'
                : 'var(--ios-blue)',
            }}
          />
        </div>
      </div>
    </section>
  );
}
