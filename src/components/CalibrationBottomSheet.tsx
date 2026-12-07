import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { formatHours, formatRate } from '../utils/formatters';
import {
  calibrateRate,
  OVERTIME_MULTIPLIER,
} from '../utils/salaryCalculator';
import { hapticImpact, hapticNotification } from '../utils/telegram';

interface CalibrationBottomSheetProps {
  open: boolean;
  initialBaseSalary: number;
  onApply: (calibrated: {
    monthlyBaseSalary: number;
    monthlyNormHours: number;
  }) => void;
  onClose: () => void;
}

export function CalibrationBottomSheet({
  open,
  initialBaseSalary,
  onApply,
  onClose,
}: CalibrationBottomSheetProps) {
  const [factTotalPayDraft, setFactTotalPayDraft] = useState('');
  const [factRegularHoursDraft, setFactRegularHoursDraft] = useState('168');
  const [factOvertimeHoursDraft, setFactOvertimeHoursDraft] = useState('0');
  const [baseSalaryDraft, setBaseSalaryDraft] = useState(
    String(initialBaseSalary)
  );

  useEffect(() => {
    if (open) {
      setBaseSalaryDraft(String(initialBaseSalary));
    }
  }, [open, initialBaseSalary]);

  const parseDraft = (raw: string): number => {
    const normalized = raw.replace(',', '.').trim();
    if (!normalized) return 0;
    const num = Number(normalized);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  };

  const factTotalPay = parseDraft(factTotalPayDraft);
  const factRegularHours = parseDraft(factRegularHoursDraft);
  const factOvertimeHours = parseDraft(factOvertimeHoursDraft);
  const currentBaseSalary = parseDraft(baseSalaryDraft);

  const result = useMemo(
    () =>
      calibrateRate({
        factTotalPay,
        factRegularHours,
        factOvertimeHours,
        currentBaseSalary,
      }),
    [factTotalPay, factRegularHours, factOvertimeHours, currentBaseSalary]
  );

  if (!open) return null;

  const handleDecimalInput =
    (setter: (v: string) => void) => (e: ChangeEvent<HTMLInputElement>) => {
      const clean = e.target.value.replace(',', '.');
      if (clean === '' || /^\d*\.?\d*$/.test(clean)) {
        setter(clean);
      }
    };

  const handleApply = () => {
    if (!result.isValid) return;
    hapticNotification('success');
    onApply({
      monthlyBaseSalary: currentBaseSalary,
      monthlyNormHours: result.calibratedNormHours,
    });
    onClose();
  };

  const overtimeRatePreview =
    result.calibratedHourlyRate * OVERTIME_MULTIPLIER;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center animate-fade-in"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.42)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Калибровка ставки"
    >
      <div
        className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-t-[20px] pb-sheet-safe animate-sheet-up shadow-2xl"
        style={{ backgroundColor: 'var(--ios-sheet-bg)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Grabber */}
        <div className="flex justify-center pt-2 pb-1">
          <div
            className="w-9 h-[5px] rounded-full"
            style={{ backgroundColor: 'var(--ios-tertiary)', opacity: 0.45 }}
          />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 pt-1 pb-3">
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: 'rgba(0, 122, 255, 0.14)',
                color: 'var(--ios-blue)',
              }}
            >
              <SlidersHorizontal className="w-[18px] h-[18px]" />
            </span>
            <div>
              <h2
                className="text-[20px] leading-[25px] font-bold tracking-[-0.3px]"
                style={{ color: 'var(--ios-text)' }}
              >
                Калибровка ставки
              </h2>
              <p
                className="text-[12px] mt-0.5"
                style={{ color: 'var(--ios-secondary)' }}
              >
                По данным расчётного листка
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              hapticImpact('light');
              onClose();
            }}
            aria-label="Закрыть"
            className="w-8 h-8 rounded-full flex items-center justify-center active:opacity-60"
            style={{
              backgroundColor: 'var(--ios-fill-secondary)',
              color: 'var(--ios-secondary)',
            }}
          >
            <X className="w-4 h-4" strokeWidth={2.4} />
          </button>
        </div>

        <div className="px-4 space-y-3.5">
          {/* Grouped Inputs */}
          <div
            className="rounded-2xl overflow-hidden"
            style={{ backgroundColor: 'var(--ios-card-elevated)' }}
          >
            {/* factTotalPay */}
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <label
                htmlFor="cal-fact-pay"
                className="text-[15px] leading-[20px] pr-2"
                style={{ color: 'var(--ios-text)' }}
              >
                Итого получил за прошлый месяц
              </label>
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  id="cal-fact-pay"
                  type="text"
                  inputMode="decimal"
                  placeholder="0"
                  value={factTotalPayDraft}
                  onFocus={(e) => e.target.select()}
                  onChange={handleDecimalInput(setFactTotalPayDraft)}
                  className="w-24 text-right bg-transparent text-[16px] font-semibold tabular-nums outline-none"
                  style={{ color: 'var(--ios-blue)' }}
                />
                <span
                  className="text-[13px] font-semibold"
                  style={{ color: 'var(--ios-secondary)' }}
                >
                  BYN
                </span>
              </div>
            </div>

            <div className="ios-hairline ml-4" />

            {/* factRegularHours */}
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <label
                htmlFor="cal-fact-reg"
                className="text-[15px] leading-[20px] pr-2"
                style={{ color: 'var(--ios-text)' }}
              >
                Отработано обычных часов
              </label>
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  id="cal-fact-reg"
                  type="text"
                  inputMode="decimal"
                  placeholder="168"
                  value={factRegularHoursDraft}
                  onFocus={(e) => e.target.select()}
                  onChange={handleDecimalInput(setFactRegularHoursDraft)}
                  className="w-20 text-right bg-transparent text-[16px] font-semibold tabular-nums outline-none"
                  style={{ color: 'var(--ios-blue)' }}
                />
                <span
                  className="text-[14px] font-medium"
                  style={{ color: 'var(--ios-secondary)' }}
                >
                  ч
                </span>
              </div>
            </div>

            <div className="ios-hairline ml-4" />

            {/* factOvertimeHours */}
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <label
                htmlFor="cal-fact-ot"
                className="text-[15px] leading-[20px] pr-2"
                style={{ color: 'var(--ios-text)' }}
              >
                Переработка (×1.5)
              </label>
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  id="cal-fact-ot"
                  type="text"
                  inputMode="decimal"
                  placeholder="0"
                  value={factOvertimeHoursDraft}
                  onFocus={(e) => e.target.select()}
                  onChange={handleDecimalInput(setFactOvertimeHoursDraft)}
                  className="w-20 text-right bg-transparent text-[16px] font-semibold tabular-nums outline-none"
                  style={{ color: 'var(--ios-orange)' }}
                />
                <span
                  className="text-[14px] font-medium"
                  style={{ color: 'var(--ios-secondary)' }}
                >
                  ч
                </span>
              </div>
            </div>

            <div className="ios-hairline ml-4" />

            {/* currentBaseSalary */}
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <label
                htmlFor="cal-base-salary"
                className="text-[15px] leading-[20px] pr-2"
                style={{ color: 'var(--ios-text)' }}
              >
                Базовая ЗП за полный месяц
              </label>
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  id="cal-base-salary"
                  type="text"
                  inputMode="decimal"
                  placeholder="2500"
                  value={baseSalaryDraft}
                  onFocus={(e) => e.target.select()}
                  onChange={handleDecimalInput(setBaseSalaryDraft)}
                  className="w-24 text-right bg-transparent text-[16px] font-semibold tabular-nums outline-none"
                  style={{ color: 'var(--ios-blue)' }}
                />
                <span
                  className="text-[13px] font-semibold"
                  style={{ color: 'var(--ios-secondary)' }}
                >
                  BYN
                </span>
              </div>
            </div>
          </div>

          {/* Preview Card */}
          <div
            className="rounded-2xl overflow-hidden"
            style={{ backgroundColor: 'var(--ios-card-elevated)' }}
          >
            <div className="px-4 py-3 flex items-center justify-between">
              <span
                className="text-[14px]"
                style={{ color: 'var(--ios-secondary)' }}
              >
                Точная ставка 1 часа
              </span>
              <span
                className="text-[15px] font-semibold tabular-nums"
                style={{ color: 'var(--ios-blue)' }}
              >
                {formatRate(result.calibratedHourlyRate)}
              </span>
            </div>

            <div className="ios-hairline ml-4" />

            <div className="px-4 py-3 flex items-center justify-between">
              <span
                className="text-[14px]"
                style={{ color: 'var(--ios-secondary)' }}
              >
                Ставка переработки (×1.5)
              </span>
              <span
                className="text-[15px] font-semibold tabular-nums"
                style={{ color: 'var(--ios-orange)' }}
              >
                {formatRate(overtimeRatePreview)}
              </span>
            </div>

            <div className="ios-hairline ml-4" />

            <div className="px-4 py-3 flex items-center justify-between">
              <span
                className="text-[14px]"
                style={{ color: 'var(--ios-secondary)' }}
              >
                Эффективная норма месяца
              </span>
              <span
                className="text-[15px] font-semibold tabular-nums"
                style={{ color: 'var(--ios-green)' }}
              >
                {result.isValid
                  ? `${formatHours(result.calibratedNormHours)} ч`
                  : '—'}
              </span>
            </div>
          </div>

          {/* Apply Button */}
          <button
            type="button"
            disabled={!result.isValid}
            onClick={handleApply}
            className="w-full h-[48px] rounded-[13px] text-[16px] font-semibold text-white transition-opacity active:opacity-80 disabled:opacity-40"
            style={{ backgroundColor: 'var(--ios-blue)' }}
          >
            Применить эти значения
          </button>
        </div>
      </div>
    </div>
  );
}
