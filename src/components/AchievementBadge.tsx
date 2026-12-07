import { useState } from 'react';
import {
  Award,
  CalendarPlus,
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  Shield,
  SlidersHorizontal,
  TrendingUp,
  Zap,
} from 'lucide-react';
import type { AchievementId } from '../utils/achievements';

interface AchievementBadgeProps {
  id: AchievementId;
  title: string;
  isUnlocked: boolean;
  isLegendary?: boolean;
  imagePath?: string;
  accentFrom: string;
  accentTo: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-10 h-10 rounded-xl',
  md: 'w-16 h-16 rounded-2xl',
  lg: 'w-28 h-28 rounded-[26px]',
};

const ICON_SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-5 h-5',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
};

function renderIcon(id: AchievementId, iconClass: string) {
  switch (id) {
    case 'first_shift':
      return <CalendarPlus className={iconClass} strokeWidth={2.2} />;
    case 'calibrated':
      return <SlidersHorizontal className={iconClass} strokeWidth={2.2} />;
    case 'norm_completed':
      return <CheckCircle2 className={iconClass} strokeWidth={2.2} />;
    case 'first_overtime':
      return <Zap className={iconClass} strokeWidth={2.2} />;
    case 'overtime_king':
      return <Crown className={iconClass} strokeWidth={2.2} />;
    case 'iron_man':
      return <Shield className={iconClass} strokeWidth={2.2} />;
    case 'marathoner':
      return <Flame className={iconClass} strokeWidth={2.2} />;
    case 'financial_leap':
      return <TrendingUp className={iconClass} strokeWidth={2.2} />;
    case 'three_thousand_legend':
      return <Award className={iconClass} strokeWidth={2.2} />;
  }
}

export function AchievementBadge({
  id,
  title,
  isUnlocked,
  isLegendary = false,
  imagePath,
  accentFrom,
  accentTo,
  size = 'md',
}: AchievementBadgeProps) {
  const [imgError, setImgError] = useState(false);
  const boxClass = SIZE_CLASSES[size];
  const iconClass = ICON_SIZE_CLASSES[size];

  // Legendary custom photo achievement (#9)
  if (id === 'three_thousand_legend') {
    if (imagePath && !imgError) {
      return (
        <div
          className={`relative overflow-hidden shrink-0 ${boxClass} ${
            isUnlocked ? 'shadow-lg' : 'opacity-65 grayscale'
          }`}
          style={{
            border: isUnlocked
              ? '2.5px solid #FFD60A'
              : '2px solid var(--ios-separator)',
            boxShadow: isUnlocked
              ? '0 6px 18px rgba(255, 159, 10, 0.35)'
              : undefined,
          }}
        >
          <img
            src={imagePath}
            alt={title}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
          {!isUnlocked ? (
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
              <Lock className="w-4 h-4 text-white/90" />
            </div>
          ) : null}
        </div>
      );
    }

    // Golden money emoji fallback when photo is not yet uploaded
    const emojiSize =
      size === 'lg'
        ? 'text-[52px]'
        : size === 'md'
          ? 'text-[30px]'
          : 'text-[20px]';
    return (
      <div
        className={`relative flex items-center justify-center shrink-0 select-none ${boxClass} ${
          isUnlocked ? 'shadow-lg' : 'opacity-60 grayscale'
        }`}
        style={{
          background:
            'linear-gradient(145deg, #FFE66D 0%, #FFD60A 45%, #FF9F0A 100%)',
          border: '2px solid rgba(255, 255, 255, 0.55)',
          boxShadow: isUnlocked
            ? '0 6px 18px rgba(255, 159, 10, 0.35), inset 0 1px 2px rgba(255,255,255,0.65)'
            : undefined,
        }}
      >
        <span className={emojiSize} role="img" aria-label="Деньги">
          💰
        </span>
      </div>
    );
  }

  // Standard Apple Fitness glossy medallion
  return (
    <div
      className={`relative flex items-center justify-center shrink-0 ${boxClass} ${
        isUnlocked ? 'text-white shadow-md' : 'opacity-55'
      }`}
      style={{
        background: isUnlocked
          ? `linear-gradient(145deg, ${accentFrom} 0%, ${accentTo} 100%)`
          : 'var(--ios-fill-secondary)',
        color: isUnlocked ? '#FFFFFF' : 'var(--ios-secondary)',
        boxShadow: isUnlocked
          ? isLegendary
            ? '0 6px 18px rgba(255, 159, 10, 0.35), inset 0 1px 1px rgba(255,255,255,0.45)'
            : '0 4px 12px rgba(0, 0, 0, 0.14), inset 0 1px 1px rgba(255,255,255,0.35)'
          : undefined,
      }}
    >
      {/* Subtle Apple Fitness top gloss */}
      {isUnlocked ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 top-1 h-1/3 rounded-t-xl"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0) 100%)',
          }}
        />
      ) : null}
      {renderIcon(id, iconClass)}
    </div>
  );
}
