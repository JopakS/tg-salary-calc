import { hapticSelection } from '../utils/telegram';

export type AppTab = 'calendar' | 'quick' | 'achievements' | 'settings';

interface TabOption {
  id: AppTab;
  label: string;
}

const TABS: TabOption[] = [
  { id: 'calendar', label: 'Календарь' },
  { id: 'quick', label: 'Расчёт' },
  { id: 'achievements', label: 'Ачивки' },
  { id: 'settings', label: 'Настройки' },
];

interface SegmentedControlProps {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
}

export function SegmentedControl({
  activeTab,
  onChange,
}: SegmentedControlProps) {
  const activeIndex = Math.max(
    0,
    TABS.findIndex((t) => t.id === activeTab)
  );

  const handleSelect = (tab: AppTab) => {
    if (tab === activeTab) return;
    hapticSelection();
    onChange(tab);
  };

  return (
    <div
      role="tablist"
      aria-label="Разделы калькулятора"
      className="relative grid grid-cols-4 rounded-[9px] p-[2px] select-none"
      style={{ backgroundColor: 'var(--ios-segment-bg)' }}
    >
      {/* Sliding active thumb */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[2px] bottom-[2px] left-[2px] rounded-[7px] shadow-[0_1px_3px_rgba(0,0,0,0.12),0_1px_1px_rgba(0,0,0,0.06)] transition-transform duration-200 ease-out"
        style={{
          width: 'calc((100% - 4px) / 4)',
          backgroundColor: 'var(--ios-segment-pill)',
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />
      {TABS.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => handleSelect(tab.id)}
            className={`relative z-10 py-[6px] px-1.5 text-[13px] leading-[18px] tracking-[-0.08px] text-center truncate transition-colors duration-150 ${
              isActive ? 'font-semibold' : 'font-medium'
            }`}
            style={{
              color: isActive ? 'var(--ios-text)' : 'var(--ios-secondary)',
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
