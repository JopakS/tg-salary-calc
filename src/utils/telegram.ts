import type { TelegramColorScheme, TelegramWebApp } from '../types/telegram';

const LIGHT_BG = '#F2F2F7';
const DARK_BG = '#000000';

export function getTelegramWebApp(): TelegramWebApp | null {
  if (typeof window === 'undefined') {
    return null;
  }
  return window.Telegram?.WebApp ?? null;
}

export function isTelegramMiniApp(): boolean {
  const tg = getTelegramWebApp();
  return Boolean(tg && typeof tg.initData === 'string' && tg.initData.length > 0);
}

export function getEffectiveColorScheme(): TelegramColorScheme {
  const tg = getTelegramWebApp();
  if (isTelegramMiniApp() && tg?.colorScheme) {
    return tg.colorScheme === 'dark' ? 'dark' : 'light';
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export function applyTelegramTheme(scheme: TelegramColorScheme): void {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', scheme === 'dark');
    document.documentElement.style.colorScheme = scheme;
  }

  const tg = getTelegramWebApp();
  if (!tg) return;

  const targetColor = scheme === 'dark' ? DARK_BG : LIGHT_BG;

  try {
    tg.setHeaderColor?.(targetColor);
  } catch {
    // Ignore on unsupported Telegram client versions
  }

  try {
    tg.setBackgroundColor?.(targetColor);
  } catch {
    // Ignore on unsupported Telegram client versions
  }
}

export function initTelegram(): TelegramColorScheme {
  const tg = getTelegramWebApp();
  if (tg) {
    try {
      tg.ready();
    } catch {
      // Ignore outside Telegram
    }
    try {
      tg.expand();
    } catch {
      // Ignore outside Telegram
    }
  }

  const scheme = getEffectiveColorScheme();
  applyTelegramTheme(scheme);
  return scheme;
}

export function subscribeToThemeChanges(
  onChange: (scheme: TelegramColorScheme) => void
): () => void {
  const tg = getTelegramWebApp();

  const handleThemeUpdate = () => {
    const scheme = getEffectiveColorScheme();
    applyTelegramTheme(scheme);
    onChange(scheme);
  };

  if (tg && typeof tg.onEvent === 'function') {
    try {
      tg.onEvent('themeChanged', handleThemeUpdate);
    } catch {
      // Ignore
    }
  }

  const mediaQuery =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  if (mediaQuery) {
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleThemeUpdate);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(handleThemeUpdate);
    }
  }

  return () => {
    if (tg && typeof tg.offEvent === 'function') {
      try {
        tg.offEvent('themeChanged', handleThemeUpdate);
      } catch {
        // Ignore
      }
    }
    if (mediaQuery) {
      if (typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', handleThemeUpdate);
      } else if (typeof mediaQuery.removeListener === 'function') {
        mediaQuery.removeListener(handleThemeUpdate);
      }
    }
  };
}

export function hapticImpact(
  style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' = 'light'
): void {
  try {
    getTelegramWebApp()?.HapticFeedback?.impactOccurred(style);
  } catch {
    // Ignore when haptics are unavailable
  }
}

export function hapticSelection(): void {
  try {
    getTelegramWebApp()?.HapticFeedback?.selectionChanged();
  } catch {
    // Ignore when haptics are unavailable
  }
}

export function hapticNotification(
  type: 'error' | 'success' | 'warning'
): void {
  try {
    getTelegramWebApp()?.HapticFeedback?.notificationOccurred(type);
  } catch {
    // Ignore when haptics are unavailable
  }
}
