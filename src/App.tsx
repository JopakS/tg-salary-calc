import { useCallback, useEffect, useState } from 'react';
import { CalendarTab } from './components/CalendarTab';
import { QuickCalcTab } from './components/QuickCalcTab';
import { SegmentedControl, type AppTab } from './components/SegmentedControl';
import { SettingsTab } from './components/SettingsTab';
import { getDaysInMonth, getMonthKey } from './utils/formatters';
import {
  DEFAULT_SETTINGS,
  type MonthShifts,
  type SalarySettings,
  type ShiftEntry,
} from './utils/salaryCalculator';
import {
  getStorageMode,
  loadMonthShifts,
  loadSettings,
  saveMonthShifts,
  saveSettings,
  type StorageMode,
} from './utils/storage';
import {
  hapticNotification,
  initTelegram,
  subscribeToThemeChanges,
} from './utils/telegram';

export function App() {
  const initialDate = new Date();
  const [activeTab, setActiveTab] = useState<AppTab>('calendar');
  const [year, setYear] = useState<number>(initialDate.getFullYear());
  const [monthIndex, setMonthIndex] = useState<number>(initialDate.getMonth());

  const [settings, setSettings] = useState<SalarySettings>(DEFAULT_SETTINGS);
  const [shiftsByMonth, setShiftsByMonth] = useState<
    Record<string, MonthShifts>
  >({});
  const [loadingMonths, setLoadingMonths] = useState<Record<string, boolean>>(
    {}
  );
  const [storageMode, setStorageMode] = useState<StorageMode>('local');

  // Persistent quick calculation state across tab switches
  const [quickRegularShifts, setQuickRegularShifts] = useState<number>(15);
  const [quickOvertimeHours, setQuickOvertimeHours] = useState<number>(0);

  // Initialize Telegram WebApp SDK, theme, and initial settings
  useEffect(() => {
    initTelegram();
    setStorageMode(getStorageMode());

    const unsubscribeTheme = subscribeToThemeChanges(() => {
      // Theme variables & Telegram header/bg colors are updated inside subscribeToThemeChanges
    });

    let active = true;
    loadSettings().then((loaded) => {
      if (active) {
        setSettings(loaded);
      }
    });

    return () => {
      active = false;
      unsubscribeTheme();
    };
  }, []);

  const currentMonthKey = getMonthKey(year, monthIndex);

  // Load shifts for active month on demand (if not yet cached)
  useEffect(() => {
    if (shiftsByMonth[currentMonthKey] !== undefined) {
      return;
    }

    let active = true;
    setLoadingMonths((prev) => ({ ...prev, [currentMonthKey]: true }));

    loadMonthShifts(currentMonthKey)
      .then((loadedShifts) => {
        if (!active) return;
        setShiftsByMonth((prev) => ({
          ...prev,
          [currentMonthKey]: prev[currentMonthKey] ?? loadedShifts,
        }));
      })
      .finally(() => {
        if (!active) return;
        setLoadingMonths((prev) => ({ ...prev, [currentMonthKey]: false }));
      });

    return () => {
      active = false;
    };
  }, [currentMonthKey, shiftsByMonth]);

  const currentShifts = shiftsByMonth[currentMonthKey] ?? {};
  const isLoadingCurrentMonth = Boolean(loadingMonths[currentMonthKey]);

  const updateCurrentMonthShifts = useCallback(
    (updater: (prev: MonthShifts) => MonthShifts) => {
      setShiftsByMonth((prevMap) => {
        const prevMonth = prevMap[currentMonthKey] ?? {};
        const nextMonth = updater(prevMonth);
        void saveMonthShifts(currentMonthKey, nextMonth);
        return {
          ...prevMap,
          [currentMonthKey]: nextMonth,
        };
      });
    },
    [currentMonthKey]
  );

  const handleSetDayShift = useCallback(
    (day: number, shift: ShiftEntry) => {
      updateCurrentMonthShifts((prev) => ({
        ...prev,
        [String(day)]: shift,
      }));
    },
    [updateCurrentMonthShifts]
  );

  const handleClearDay = useCallback(
    (day: number) => {
      updateCurrentMonthShifts((prev) => {
        const next = { ...prev };
        delete next[String(day)];
        return next;
      });
    },
    [updateCurrentMonthShifts]
  );

  const handleFillWorkweek = useCallback(() => {
    const daysCount = getDaysInMonth(year, monthIndex);
    const nextShifts: MonthShifts = {};

    for (let day = 1; day <= daysCount; day++) {
      const dayOfWeek = new Date(year, monthIndex, day).getDay();
      // Monday (1) .. Friday (5)
      if (dayOfWeek >= 1 && dayOfWeek <= 5) {
        nextShifts[String(day)] = {
          regularHours: settings.defaultShiftHours,
          overtimeHours: 0,
        };
      }
    }

    hapticNotification('success');
    updateCurrentMonthShifts(() => nextShifts);
  }, [year, monthIndex, settings.defaultShiftHours, updateCurrentMonthShifts]);

  const handleClearMonth = useCallback(() => {
    hapticNotification('warning');
    updateCurrentMonthShifts(() => ({}));
  }, [updateCurrentMonthShifts]);

  const handlePrevMonth = () => {
    if (monthIndex === 0) {
      setYear((y) => y - 1);
      setMonthIndex(11);
    } else {
      setMonthIndex((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (monthIndex === 11) {
      setYear((y) => y + 1);
      setMonthIndex(0);
    } else {
      setMonthIndex((m) => m + 1);
    }
  };

  const handleGoToToday = () => {
    const today = new Date();
    setYear(today.getFullYear());
    setMonthIndex(today.getMonth());
  };

  const handleUpdateSettings = useCallback((nextSettings: SalarySettings) => {
    setSettings(nextSettings);
    void saveSettings(nextSettings);
  }, []);

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto">
      {/* Sticky iOS Header with Segmented Control */}
      <header
        className="sticky top-0 z-30 px-4 pt-3 pb-2.5 backdrop-blur-xl"
        style={{ backgroundColor: 'var(--ios-header-bg)' }}
      >
        <SegmentedControl activeTab={activeTab} onChange={setActiveTab} />
      </header>

      {/* Active Tab Content */}
      <main className="flex-1 pt-1.5 pb-safe">
        {activeTab === 'calendar' ? (
          <CalendarTab
            year={year}
            monthIndex={monthIndex}
            shifts={currentShifts}
            settings={settings}
            isLoadingMonth={isLoadingCurrentMonth}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
            onGoToToday={handleGoToToday}
            onSetDayShift={handleSetDayShift}
            onClearDay={handleClearDay}
            onFillWorkweek={handleFillWorkweek}
            onClearMonth={handleClearMonth}
          />
        ) : null}

        {activeTab === 'quick' ? (
          <QuickCalcTab
            regularShifts={quickRegularShifts}
            overtimeHours={quickOvertimeHours}
            settings={settings}
            onChangeRegularShifts={setQuickRegularShifts}
            onChangeOvertimeHours={setQuickOvertimeHours}
          />
        ) : null}

        {activeTab === 'settings' ? (
          <SettingsTab
            settings={settings}
            storageMode={storageMode}
            onUpdateSettings={handleUpdateSettings}
          />
        ) : null}
      </main>
    </div>
  );
}

export default App;
