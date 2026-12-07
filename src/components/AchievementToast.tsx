import type { EvaluatedAchievement } from '../utils/achievements';
import { AchievementBadge } from './AchievementBadge';

interface AchievementToastProps {
  achievement: EvaluatedAchievement | null;
  onTap: () => void;
}

export function AchievementToast({
  achievement,
  onTap,
}: AchievementToastProps) {
  if (!achievement) return null;

  return (
    <div className="fixed top-3 left-4 right-4 z-50 max-w-lg mx-auto pointer-events-none">
      <button
        type="button"
        onClick={onTap}
        className="pointer-events-auto w-full rounded-2xl px-3.5 py-2.5 flex items-center gap-3 text-left backdrop-blur-xl shadow-[0_10px_28px_rgba(0,0,0,0.18)] animate-toast-down active:scale-[0.98] transition-transform"
        style={{
          backgroundColor: 'var(--ios-modal-bg)',
          border: '0.5px solid var(--ios-separator)',
        }}
      >
        <AchievementBadge
          id={achievement.id}
          title={achievement.title}
          isUnlocked={true}
          isLegendary={achievement.isLegendary}
          imagePath={achievement.imagePath}
          accentFrom={achievement.accentFrom}
          accentTo={achievement.accentTo}
          size="sm"
        />
        <div className="min-w-0 flex-1">
          <div
            className="text-[11px] font-semibold uppercase tracking-[0.4px]"
            style={{ color: 'var(--ios-orange)' }}
          >
            Новое достижение!
          </div>
          <div
            className="text-[15px] leading-[19px] font-semibold truncate"
            style={{ color: 'var(--ios-text)' }}
          >
            {achievement.title}
          </div>
        </div>
      </button>
    </div>
  );
}
