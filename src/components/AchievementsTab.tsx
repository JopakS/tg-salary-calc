import { useState } from 'react';
import { Award } from 'lucide-react';
import type { EvaluatedAchievement } from '../utils/achievements';
import { formatAchievementDate } from '../utils/formatters';
import { hapticImpact } from '../utils/telegram';
import { AchievementBadge } from './AchievementBadge';
import { AchievementDetailSheet } from './AchievementDetailSheet';

interface AchievementsTabProps {
  achievements: EvaluatedAchievement[];
}

export function AchievementsTab({ achievements }: AchievementsTabProps) {
  const [selected, setSelected] = useState<EvaluatedAchievement | null>(null);

  const unlockedCount = achievements.filter((a) => a.isUnlocked).length;
  const totalCount = achievements.length;
  const overallPercent =
    totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Top Fitness Summary Card */}
      <section
        className="mx-4 rounded-2xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
        style={{ backgroundColor: 'var(--ios-card)' }}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <span
              className="text-[13px] font-medium tracking-[-0.08px]"
              style={{ color: 'var(--ios-secondary)' }}
            >
              Награды и прогресс
            </span>
            <div
              className="mt-0.5 text-[28px] leading-[34px] font-bold tracking-[-0.3px] tabular-nums"
              style={{ color: 'var(--ios-text)' }}
            >
              {unlockedCount} из {totalCount}
            </div>
          </div>
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center"
            style={{
              background:
                'linear-gradient(145deg, #FFD60A 0%, #FF9F0A 100%)',
              color: '#FFFFFF',
            }}
          >
            <Award className="w-6 h-6" strokeWidth={2.2} />
          </div>
        </div>

        <div className="mt-3">
          <div
            className="h-2 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--ios-fill-tertiary)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${overallPercent}%`,
                background:
                  'linear-gradient(90deg, #34C759 0%, #007AFF 60%, #FF9F0A 100%)',
              }}
            />
          </div>
        </div>
      </section>

      {/* 2-Column Apple Fitness Achievement Grid */}
      <div className="mx-4 grid grid-cols-2 gap-3">
        {achievements.map((item) => {
          const isLegend = Boolean(item.isLegendary);
          const dateLabel = item.unlockedAt
            ? formatAchievementDate(item.unlockedAt)
            : 'Получено';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                hapticImpact('light');
                setSelected(item);
              }}
              className={`rounded-2xl p-3.5 flex flex-col items-center text-center transition-transform active:scale-[0.97] shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
                isLegend ? 'col-span-2' : ''
              }`}
              style={{
                backgroundColor: 'var(--ios-card)',
                border:
                  isLegend && item.isUnlocked
                    ? '1.5px solid rgba(255, 214, 10, 0.7)'
                    : '1px solid transparent',
              }}
            >
              <AchievementBadge
                id={item.id}
                title={item.title}
                isUnlocked={item.isUnlocked}
                isLegendary={item.isLegendary}
                imagePath={item.imagePath}
                accentFrom={item.accentFrom}
                accentTo={item.accentTo}
                size="md"
              />

              {isLegend ? (
                <span
                  className="mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.4px]"
                  style={{
                    backgroundColor: 'rgba(255, 159, 10, 0.16)',
                    color: 'var(--ios-orange)',
                  }}
                >
                  Легендарная награда
                </span>
              ) : null}

              <div
                className="mt-2.5 text-[14px] leading-[18px] font-semibold tracking-[-0.15px]"
                style={{
                  color: item.isUnlocked
                    ? 'var(--ios-text)'
                    : 'var(--ios-secondary)',
                }}
              >
                {item.title}
              </div>

              {item.isUnlocked ? (
                <div
                  className="mt-1 text-[11px] font-medium tabular-nums"
                  style={{ color: 'var(--ios-green)' }}
                >
                  {dateLabel}
                </div>
              ) : (
                <div className="mt-2 w-full space-y-1">
                  <div
                    className="h-1.5 w-full rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--ios-fill-tertiary)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(100, Math.max(0, item.progressPercent))}%`,
                        backgroundColor: 'var(--ios-blue)',
                      }}
                    />
                  </div>
                  <div
                    className="text-[11px] font-medium tabular-nums truncate"
                    style={{ color: 'var(--ios-secondary)' }}
                  >
                    {item.progressLabel}
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      <AchievementDetailSheet
        achievement={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
