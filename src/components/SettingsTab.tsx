import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { Cloud, HardDrive } from 'lucide-react';
import { formatCurrency, formatHours, formatRate } from '../utils/formatters';
import {
  calculateRates,
  type SalarySettings,
} from '../utils/salaryCalculator';
import type { StorageMode } from '../utils/storage';
import { hapticSelection } from '../utils/telegram';

const NORM_HOURS_PRESETS = [160, 168, 176];
const SHIFT_HOURS_PRESETS = [8, 11, 12];

interface SettingsTabProps {
  settings: SalarySettings;
  storageMode: StorageMode;
  onUpdateSettings: (next: SalarySettings) => void;
}

export function SettingsTab({
  settings,
  storageMode,
  onUpdateSettings,
}: SettingsTabProps) {
  const [salaryDraft, setSalaryDraft] = useState(
    String(settings.monthlyBaseSalary)
  );
  const [normDraft, setNormDraft] = useState(
    formatHours(settings.monthlyNormHours)
  );
  const [shiftDraft, setShiftDraft] = useState(
    formatHours(settings.defaultShiftHours)
  );

  useEffect(() => {
    setSalaryDraft(String(settings.monthlyBaseSalary));
  }, [settings.monthlyBaseSalary]);

  useEffect(() => {
    setNormDraft(formatHours(settings.monthlyNormHours));
  }, [settings.monthlyNormHours]);

  useEffect(() => {
    setShiftDraft(formatHours(settings.defaultShiftHours));
  }, [settings.defaultShiftHours]);

  const rates = useMemo(() => calculateRates(settings), [settings]);
  const standardShiftPay = rates.hourlyRate * settings.defaultShiftHours;

  const handleSalaryChange = (e: ChangeEvent<HTMLInputElement>) => {
    const clean = e.target.value.replace(',', '.');
    if (clean === '' || /^\d*\.?\d*$/.test(clean)) {
      setSalaryDraft(clean);
      const parsed = Number(clean);
      if (clean !== '' && Number.isFinite(parsed) && parsed >= 0) {
        onUpdateSettings({ ...settings, monthlyBaseSalary: parsed });
      } else if (clean === '') {
        onUpdateSettings({ ...settings, monthlyBaseSalary: 0 });
      }
    }
  };

  const handleNormChange = (e: ChangeEvent<HTMLInputElement>) => {
    const clean = e.target.value.replace(',', '.');
    if (clean === '' || /^\d*\.?\d*$/.test(clean)) {
      setNormDraft(clean);
      const parsed = Number(clean);
      if (clean !== '' && Number.isFinite(parsed) && parsed > 0) {
        onUpdateSettings({ ...settings, monthlyNormHours: parsed });
      }
    }
  };

  const handleNormBlur = () => {
    const parsed = Number(normDraft.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setNormDraft(formatHours(settings.monthlyNormHours));
    } else {
      setNormDraft(formatHours(parsed));
    }
  };

  const handleShiftChange = (e: ChangeEvent<HTMLInputElement>) => {
    const clean = e.target.value.replace(',', '.');
    if (clean === '' || /^\d*\.?\d*$/.test(clean)) {
      setShiftDraft(clean);
      const parsed = Number(clean);
      if (
        clean !== '' &&
        Number.isFinite(parsed) &&
        parsed > 0 &&
        parsed <= 24
      ) {
        onUpdateSettings({ ...settings, defaultShiftHours: parsed });
      }
    }
  };

  const handleShiftBlur = () => {
    const parsed = Number(shiftDraft.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 24) {
      setShiftDraft(formatHours(settings.defaultShiftHours));
    } else {
      setShiftDraft(formatHours(parsed));
    }
  };

  return (
    <div className="space-y-5">
      {/* Main Inset Grouped Settings List */}
      <div className="mx-4">
        <div
          className="px-4 pb-1.5 text-[12px] font-medium uppercase tracking-[0.4px]"
          style={{ color: 'var(--ios-secondary)' }}
        >
          Условия оплаты
        </div>

        <div
          className="rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          style={{ backgroundColor: 'var(--ios-card)' }}
        >
          {/* Monthly base salary */}
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <label
              htmlFor="monthlyBaseSalary"
              className="text-[16px] leading-[21px] font-normal shrink-0"
              style={{ color: 'var(--ios-text)' }}
            >
              Оклад за месяц
            </label>
            <div className="flex items-center gap-1.5 min-w-0">
              <input
                id="monthlyBaseSalary"
                type="text"
                inputMode="decimal"
                value={salaryDraft}
                onFocus={(e) => e.target.select()}
                onChange={handleSalaryChange}
                onBlur={() =>
                  setSalaryDraft(String(settings.monthlyBaseSalary))
                }
                className="w-32 text-right bg-transparent text-[16px] font-semibold tabular-nums outline-none"
                style={{ color: 'var(--ios-blue)' }}
              />
              <span
                className="text-[15px] font-medium"
                style={{ color: 'var(--ios-secondary)' }}
              >
                ₽
              </span>
            </div>
          </div>

          <div className="ios-hairline ml-4" />

          {/* Monthly norm hours + presets */}
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="monthlyNormHours"
                className="text-[16px] leading-[21px] font-normal shrink-0"
                style={{ color: 'var(--ios-text)' }}
              >
                Норма часов в месяце
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="monthlyNormHours"
                  type="text"
                  inputMode="decimal"
                  value={normDraft}
                  onFocus={(e) => e.target.select()}
                  onChange={handleNormChange}
                  onBlur={handleNormBlur}
                  className="w-20 text-right bg-transparent text-[16px] font-semibold tabular-nums outline-none"
                  style={{ color: 'var(--ios-blue)' }}
                />
                <span
                  className="text-[15px] font-medium"
                  style={{ color: 'var(--ios-secondary)' }}
                >
                  ч
                </span>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-end gap-1.5">
              {NORM_HOURS_PRESETS.map((preset) => {
                const isActive = settings.monthlyNormHours === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      hapticSelection();
                      onUpdateSettings({
                        ...settings,
                        monthlyNormHours: preset,
                      });
                    }}
                    className="px-3 py-1 rounded-full text-[13px] font-semibold tabular-nums transition-colors active:opacity-70"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--ios-blue)'
                        : 'var(--ios-fill-tertiary)',
                      color: isActive ? '#FFFFFF' : 'var(--ios-text)',
                    }}
                  >
                    {preset} ч
                  </button>
                );
              })}
            </div>
          </div>

          <div className="ios-hairline ml-4" />

          {/* Standard shift hours + presets */}
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="defaultShiftHours"
                className="text-[16px] leading-[21px] font-normal shrink-0"
                style={{ color: 'var(--ios-text)' }}
              >
                Стандартная смена
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="defaultShiftHours"
                  type="text"
                  inputMode="decimal"
                  value={shiftDraft}
                  onFocus={(e) => e.target.select()}
                  onChange={handleShiftChange}
                  onBlur={handleShiftBlur}
                  className="w-20 text-right bg-transparent text-[16px] font-semibold tabular-nums outline-none"
                  style={{ color: 'var(--ios-blue)' }}
                />
                <span
                  className="text-[15px] font-medium"
                  style={{ color: 'var(--ios-secondary)' }}
                >
                  ч
                </span>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-end gap-1.5">
              {SHIFT_HOURS_PRESETS.map((preset) => {
                const isActive = settings.defaultShiftHours === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      hapticSelection();
                      onUpdateSettings({
                        ...settings,
                        defaultShiftHours: preset,
                      });
                    }}
                    className="px-3 py-1 rounded-full text-[13px] font-semibold tabular-nums transition-colors active:opacity-70"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--ios-blue)'
                        : 'var(--ios-fill-tertiary)',
                      color: isActive ? '#FFFFFF' : 'var(--ios-text)',
                    }}
                  >
                    {preset} ч
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Calculated Rates Info Card */}
      <div className="mx-4">
        <div
          className="px-4 pb-1.5 text-[12px] font-medium uppercase tracking-[0.4px]"
          style={{ color: 'var(--ios-secondary)' }}
        >
          Расчётные ставки
        </div>

        <div
          className="rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          style={{ backgroundColor: 'var(--ios-card)' }}
        >
          <div className="px-4 py-3.5 flex items-center justify-between">
            <span
              className="text-[15px]"
              style={{ color: 'var(--ios-text)' }}
            >
              Стоимость 1 обычного часа
            </span>
            <span
              className="text-[16px] font-semibold tabular-nums"
              style={{ color: 'var(--ios-blue)' }}
            >
              {formatRate(rates.hourlyRate)}
            </span>
          </div>

          <div className="ios-hairline ml-4" />

          <div className="px-4 py-3.5 flex items-center justify-between">
            <span
              className="text-[15px]"
              style={{ color: 'var(--ios-text)' }}
            >
              Стоимость 1 часа переработки (×1.5)
            </span>
            <span
              className="text-[16px] font-semibold tabular-nums"
              style={{ color: 'var(--ios-orange)' }}
            >
              {formatRate(rates.overtimeHourlyRate)}
            </span>
          </div>

          <div className="ios-hairline ml-4" />

          <div className="px-4 py-3.5 flex items-center justify-between">
            <span
              className="text-[15px]"
              style={{ color: 'var(--ios-text)' }}
            >
              Стандартная смена ({formatHours(settings.defaultShiftHours)} ч)
            </span>
            <span
              className="text-[16px] font-semibold tabular-nums"
              style={{ color: 'var(--ios-green)' }}
            >
              {formatCurrency(standardShiftPay)}
            </span>
          </div>
        </div>
      </div>

      {/* Storage Status Footer */}
      <div className="mx-8 flex items-start gap-2 text-[12px] leading-[17px]">
        {storageMode === 'cloud' ? (
          <Cloud
            className="w-4 h-4 shrink-0 mt-0.5"
            style={{ color: 'var(--ios-blue)' }}
          />
        ) : (
          <HardDrive
            className="w-4 h-4 shrink-0 mt-0.5"
            style={{ color: 'var(--ios-secondary)' }}
          />
        )}
        <p style={{ color: 'var(--ios-secondary)' }}>
          {storageMode === 'cloud'
            ? 'Данные синхронизируются через Telegram CloudStorage и привязаны к вашему аккаунту.'
            : 'Локальный режим (localStorage). При открытии внутри Telegram включится облачная синхронизация.'}
        </p>
      </div>
    </div>
  );
}
