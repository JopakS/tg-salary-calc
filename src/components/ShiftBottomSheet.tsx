import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Sparkles, Trash2, X } from 'lucide-react';
import {
  formatCurrency,
  formatDaySheetTitle,
  formatHours,
} from '../utils/formatters';
import {
  calculateSalary,
  type SalarySettings,
  type ShiftEntry,
} from '../utils/salaryCalculator';
import { hapticImpact, hapticSelection } from '../utils/telegram';
import { IosStepper } from './IosStepper';

interface ShiftBottomSheetProps {
  open: boolean;
  year: number;
  monthIndex: number;
  day: number | null;
  currentShift?: ShiftEntry;
  settings: SalarySettings;
  onSelectShift: (day: number, shift: ShiftEntry) => void;
  onClearDay: (day: number) => void;
  onClose: () => void;
}

export function ShiftBottomSheet({
  open,
  year,
  monthIndex,
  day,
  currentShift,
  settings,
  onSelectShift,
  onClearDay,
  onClose,
}: ShiftBottomSheetProps) {
  const defaultHours = settings.defaultShiftHours;
  const [customExpanded, setCustomExpanded] = useState(false);
  const [customRegular, setCustomRegular] = useState(defaultHours);
  const [customOvertime, setCustomOvertime] = useState(0);

  useEffect(() => {
    if (!open || day === null) return;

    if (currentShift) {
      setCustomRegular(currentShift.regularHours);
      setCustomOvertime(currentShift.overtimeHours);

      const isStandardPreset =
        currentShift.regularHours === defaultHours &&
        currentShift.overtimeHours === 0;
      const is12hPreset =
        currentShift.regularHours === 8 && currentShift.overtimeHours === 4;

      setCustomExpanded(!isStandardPreset && !is12hPreset);
    } else {
      setCustomRegular(defaultHours);
      setCustomOvertime(0);
      setCustomExpanded(false);
    }
  }, [open, day, currentShift, defaultHours]);

  if (!open || day === null) return null;

  const title = formatDaySheetTitle(year, monthIndex, day);
  const customCalc = calculateSalary(customRegular, customOvertime, settings);

  const handleQuickFullDay = () => {
    hapticImpact('light');
    onSelectShift(day, { regularHours: defaultHours, overtimeHours: 0 });
    onClose();
  };

  const handleQuick12Hours = () => {
    hapticImpact('light');
    onSelectShift(day, { regularHours: 8, overtimeHours: 4 });
    onClose();
  };

  const handleSaveCustom = () => {
    hapticImpact('light');
    if (customRegular <= 0 && customOvertime <= 0) {
      onClearDay(day);
    } else {
      onSelectShift(day, {
        regularHours: customRegular,
        overtimeHours: customOvertime,
      });
    }
    onClose();
  };

  const handleClear = () => {
    hapticImpact('light');
    onClearDay(day);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center animate-fade-in"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Выбор смены: ${title}`}
    >
      <div
        className="w-full max-w-lg rounded-t-[20px] pb-sheet-safe animate-sheet-up shadow-2xl"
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

        {/* Sheet Header */}
        <div className="flex items-center justify-between px-4 pt-1 pb-3">
          <div>
            <h2
              className="text-[20px] leading-[25px] font-bold tracking-[-0.3px]"
              style={{ color: 'var(--ios-text)' }}
            >
              {title}
            </h2>
            {currentShift ? (
              <p
                className="text-[13px] mt-0.5 tabular-nums"
                style={{ color: 'var(--ios-secondary)' }}
              >
                Сейчас: {formatHours(currentShift.regularHours)} ч
                {currentShift.overtimeHours > 0
                  ? ` + ${formatHours(currentShift.overtimeHours)} ч ×1.5`
                  : ''}
              </p>
            ) : (
              <p
                className="text-[13px] mt-0.5"
                style={{ color: 'var(--ios-secondary)' }}
              >
                Выберите тип смены
              </p>
            )}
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

        {/* Inset Grouped Action List */}
        <div className="px-4 space-y-3">
          <div
            className="rounded-2xl overflow-hidden"
            style={{ backgroundColor: 'var(--ios-card-elevated)' }}
          >
            {/* Option 1: Full day */}
            <button
              type="button"
              onClick={handleQuickFullDay}
              className="w-full px-4 py-3.5 flex items-center justify-between text-left active:opacity-60 transition-opacity"
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor: 'rgba(0, 122, 255, 0.14)',
                    color: 'var(--ios-blue)',
                  }}
                >
                  <Clock className="w-[18px] h-[18px]" />
                </span>
                <div>
                  <div
                    className="text-[16px] font-medium"
                    style={{ color: 'var(--ios-text)' }}
                  >
                    Полный день ({formatHours(defaultHours)} ч)
                  </div>
                  <div
                    className="text-[12px] tabular-nums"
                    style={{ color: 'var(--ios-secondary)' }}
                  >
                    {formatHours(defaultHours)} обычных часов
                  </div>
                </div>
              </div>
              <span
                className="text-[14px] font-semibold tabular-nums"
                style={{ color: 'var(--ios-blue)' }}
              >
                {formatCurrency(
                  calculateSalary(defaultHours, 0, settings).totalPay
                )}
              </span>
            </button>

            <div className="ios-hairline ml-[60px]" />

            {/* Option 2: 12h shift (8 + 4 * 1.5) */}
            <button
              type="button"
              onClick={handleQuick12Hours}
              className="w-full px-4 py-3.5 flex items-center justify-between text-left active:opacity-60 transition-opacity"
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor: 'rgba(255, 149, 0, 0.16)',
                    color: 'var(--ios-orange)',
                  }}
                >
                  <Sparkles className="w-[18px] h-[18px]" />
                </span>
                <div>
                  <div
                    className="text-[16px] font-medium"
                    style={{ color: 'var(--ios-text)' }}
                  >
                    Смена 12 ч (8 ч + 4 ч ×1.5)
                  </div>
                  <div
                    className="text-[12px] tabular-nums"
                    style={{ color: 'var(--ios-secondary)' }}
                  >
                    8 ч обычных + 4 ч переработки
                  </div>
                </div>
              </div>
              <span
                className="text-[14px] font-semibold tabular-nums"
                style={{ color: 'var(--ios-orange)' }}
              >
                {formatCurrency(calculateSalary(8, 4, settings).totalPay)}
              </span>
            </button>

            <div className="ios-hairline ml-[60px]" />

            {/* Option 3: Custom hours toggle */}
            <button
              type="button"
              onClick={() => {
                hapticSelection();
                setCustomExpanded((prev) => !prev);
              }}
              className="w-full px-4 py-3.5 flex items-center justify-between text-left active:opacity-60 transition-opacity"
            >
              <div>
                <div
                  className="text-[16px] font-medium"
                  style={{ color: 'var(--ios-text)' }}
                >
                  Свои часы (Кастом)
                </div>
                <div
                  className="text-[12px]"
                  style={{ color: 'var(--ios-secondary)' }}
                >
                  Точная настройка с шагом 0.5 ч
                </div>
              </div>
              <span style={{ color: 'var(--ios-secondary)' }}>
                {customExpanded ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </span>
            </button>

            {customExpanded ? (
              <div className="px-4 pb-4 pt-1">
                <div className="ios-hairline mb-3" />

                <div className="flex items-center justify-between py-2">
                  <div>
                    <div
                      className="text-[15px] font-medium"
                      style={{ color: 'var(--ios-text)' }}
                    >
                      Обычные часы
                    </div>
                  </div>
                  <IosStepper
                    value={customRegular}
                    onChange={setCustomRegular}
                    step={0.5}
                    min={0}
                    max={24}
                    inputMode="decimal"
                    ariaLabel="Обычные часы"
                  />
                </div>

                <div className="flex items-center justify-between py-2">
                  <div>
                    <div
                      className="text-[15px] font-medium"
                      style={{ color: 'var(--ios-text)' }}
                    >
                      Часы переработки (×1.5)
                    </div>
                  </div>
                  <IosStepper
                    value={customOvertime}
                    onChange={setCustomOvertime}
                    step={0.5}
                    min={0}
                    max={24}
                    inputMode="decimal"
                    ariaLabel="Часы переработки"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSaveCustom}
                  className="mt-3 w-full h-[46px] rounded-[12px] text-[16px] font-semibold text-white active:opacity-80 transition-opacity flex items-center justify-center gap-2 tabular-nums"
                  style={{ backgroundColor: 'var(--ios-blue)' }}
                >
                  <span>Сохранить</span>
                  <span className="opacity-90">
                    · {formatCurrency(customCalc.totalPay)}
                  </span>
                </button>
              </div>
            ) : null}
          </div>

          {/* Option 4: Destructive Clear / Day off */}
          <button
            type="button"
            onClick={handleClear}
            className="w-full h-[48px] rounded-2xl flex items-center justify-center gap-2 text-[16px] font-medium active:opacity-60 transition-opacity"
            style={{
              backgroundColor: 'var(--ios-card-elevated)',
              color: 'var(--ios-red)',
            }}
          >
            <Trash2 className="w-[17px] h-[17px]" />
            <span>Выходной / Очистить день</span>
          </button>
        </div>
      </div>
    </div>
  );
}
