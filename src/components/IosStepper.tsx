import { useEffect, useState, type ChangeEvent } from 'react';
import { Minus, Plus } from 'lucide-react';
import { formatHours } from '../utils/formatters';
import { hapticSelection } from '../utils/telegram';

interface IosStepperProps {
  value: number;
  onChange: (nextValue: number) => void;
  step?: number;
  min?: number;
  max?: number;
  inputMode?: 'decimal' | 'numeric';
  ariaLabel: string;
}

export function IosStepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 999,
  inputMode = 'decimal',
  ariaLabel,
}: IosStepperProps) {
  const [draft, setDraft] = useState<string>(formatHours(value));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setDraft(formatHours(value));
    }
  }, [value, isFocused]);

  const clampAndRound = (raw: number): number => {
    const clamped = Math.min(max, Math.max(min, raw));
    return Number(clamped.toFixed(2));
  };

  const handleDecrement = () => {
    if (value <= min) return;
    hapticSelection();
    const next = clampAndRound(value - step);
    onChange(next);
    setDraft(formatHours(next));
  };

  const handleIncrement = () => {
    if (value >= max) return;
    hapticSelection();
    const next = clampAndRound(value + step);
    onChange(next);
    setDraft(formatHours(next));
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value.replace(',', '.');
    if (text === '' || /^\d*\.?\d*$/.test(text)) {
      setDraft(text);
      if (text === '') {
        onChange(min);
        return;
      }
      const parsed = Number(text);
      if (Number.isFinite(parsed)) {
        onChange(clampAndRound(parsed));
      }
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    const parsed = Number(draft.replace(',', '.'));
    const next = Number.isFinite(parsed) ? clampAndRound(parsed) : min;
    onChange(next);
    setDraft(formatHours(next));
  };

  const canDecrement = value > min;
  const canIncrement = value < max;

  return (
    <div
      className="inline-flex items-center rounded-[10px] p-[2px] select-none"
      style={{ backgroundColor: 'var(--ios-fill-tertiary)' }}
    >
      <button
        type="button"
        onClick={handleDecrement}
        disabled={!canDecrement}
        aria-label={`Уменьшить ${ariaLabel}`}
        className="w-9 h-8 flex items-center justify-center rounded-[8px] transition-opacity active:opacity-50 disabled:opacity-30"
        style={{ color: 'var(--ios-text)' }}
      >
        <Minus className="w-4 h-4" strokeWidth={2.2} />
      </button>

      <div className="ios-hairline-v h-4 opacity-60" />

      <input
        type="text"
        inputMode={inputMode}
        aria-label={ariaLabel}
        value={draft}
        onFocus={(e) => {
          setIsFocused(true);
          e.target.select();
        }}
        onChange={handleInputChange}
        onBlur={handleBlur}
        className="w-12 h-8 bg-transparent text-center text-[15px] font-semibold tabular-nums outline-none"
        style={{ color: 'var(--ios-text)' }}
      />

      <div className="ios-hairline-v h-4 opacity-60" />

      <button
        type="button"
        onClick={handleIncrement}
        disabled={!canIncrement}
        aria-label={`Увеличить ${ariaLabel}`}
        className="w-9 h-8 flex items-center justify-center rounded-[8px] transition-opacity active:opacity-50 disabled:opacity-30"
        style={{ color: 'var(--ios-text)' }}
      >
        <Plus className="w-4 h-4" strokeWidth={2.2} />
      </button>
    </div>
  );
}
