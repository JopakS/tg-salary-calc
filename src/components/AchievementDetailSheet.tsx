import { useEffect, useState } from 'react';
import { Check, Share2, X } from 'lucide-react';
import type { EvaluatedAchievement } from '../utils/achievements';
import { formatAchievementDate } from '../utils/formatters';
import { hapticImpact, hapticNotification } from '../utils/telegram';
import { AchievementBadge } from './AchievementBadge';

interface AchievementDetailSheetProps {
  achievement: EvaluatedAchievement | null;
  onClose: () => void;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function AchievementDetailSheet({
  achievement,
  onClose,
}: AchievementDetailSheetProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [achievement?.id]);

  if (!achievement) return null;

  const handleShare = async () => {
    const statusText = achievement.isUnlocked
      ? `🏆 Открыл достижение «${achievement.title}»!`
      : `🎯 Иду к достижению «${achievement.title}» (${achievement.progressLabel})`;
    const shareText = `${statusText}\n${achievement.description}\n— Зарплатный калькулятор`;

    const ok = await copyTextToClipboard(shareText);
    if (ok) {
      hapticNotification('success');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } else {
      hapticImpact('light');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center animate-fade-in"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.42)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={achievement.title}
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

        {/* Close button row */}
        <div className="flex justify-end px-4 pt-1">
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

        {/* Content */}
        <div className="px-5 pb-2 flex flex-col items-center text-center">
          <AchievementBadge
            id={achievement.id}
            title={achievement.title}
            isUnlocked={achievement.isUnlocked}
            isLegendary={achievement.isLegendary}
            imagePath={achievement.imagePath}
            accentFrom={achievement.accentFrom}
            accentTo={achievement.accentTo}
            size="lg"
          />

          {achievement.isLegendary ? (
            <span
              className="mt-3 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-[0.4px]"
              style={{
                backgroundColor: 'rgba(255, 159, 10, 0.16)',
                color: 'var(--ios-orange)',
              }}
            >
              Легендарная награда
            </span>
          ) : null}

          <h2
            className="mt-3 text-[22px] leading-[27px] font-bold tracking-[-0.3px]"
            style={{ color: 'var(--ios-text)' }}
          >
            {achievement.title}
          </h2>

          <p
            className="mt-1.5 text-[15px] leading-[20px] max-w-xs"
            style={{ color: 'var(--ios-secondary)' }}
          >
            {achievement.description}
          </p>

          {/* Status / Progress Card */}
          <div
            className="mt-4 w-full rounded-2xl p-3.5"
            style={{ backgroundColor: 'var(--ios-card-elevated)' }}
          >
            {achievement.isUnlocked ? (
              <div className="flex items-center justify-between text-[14px]">
                <span style={{ color: 'var(--ios-secondary)' }}>
                  Статус награды
                </span>
                <span
                  className="font-semibold tabular-nums"
                  style={{ color: 'var(--ios-green)' }}
                >
                  {achievement.unlockedAt
                    ? `Получено ${formatAchievementDate(achievement.unlockedAt)}`
                    : 'Разблокировано'}
                </span>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[13px]">
                  <span style={{ color: 'var(--ios-secondary)' }}>
                    Текущий прогресс
                  </span>
                  <span
                    className="font-semibold tabular-nums"
                    style={{ color: 'var(--ios-text)' }}
                  >
                    {achievement.progressLabel}
                  </span>
                </div>
                <div
                  className="h-2 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--ios-fill-tertiary)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(0, achievement.progressPercent))}%`,
                      backgroundColor: 'var(--ios-blue)',
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="mt-3.5 w-full h-[48px] rounded-[13px] flex items-center justify-center gap-2 text-[16px] font-semibold text-white active:opacity-80 transition-opacity"
            style={{
              backgroundColor: copied ? 'var(--ios-green)' : 'var(--ios-blue)',
            }}
          >
            {copied ? (
              <>
                <Check className="w-5 h-5" />
                <span>Скопировано!</span>
              </>
            ) : (
              <>
                <Share2 className="w-[18px] h-[18px]" />
                <span>Поделиться достижением</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
