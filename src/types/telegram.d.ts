export type TelegramColorScheme = 'light' | 'dark';

export interface TelegramHapticFeedback {
  impactOccurred: (
    style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'
  ) => void;
  notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
  selectionChanged: () => void;
}

export interface TelegramCloudStorage {
  setItem: (
    key: string,
    value: string,
    callback?: (error: Error | string | null, success?: boolean) => void
  ) => void;
  getItem: (
    key: string,
    callback: (error: Error | string | null, value?: string) => void
  ) => void;
  getItems: (
    keys: string[],
    callback: (
      error: Error | string | null,
      values?: Record<string, string>
    ) => void
  ) => void;
  removeItem: (
    key: string,
    callback?: (error: Error | string | null, success?: boolean) => void
  ) => void;
  removeItems: (
    keys: string[],
    callback?: (error: Error | string | null, success?: boolean) => void
  ) => void;
  getKeys: (
    callback: (error: Error | string | null, keys?: string[]) => void
  ) => void;
}

export interface TelegramThemeParams {
  bg_color?: string;
  text_color?: string;
  hint_color?: string;
  link_color?: string;
  button_color?: string;
  button_text_color?: string;
  secondary_bg_color?: string;
  header_bg_color?: string;
}

export interface TelegramWebApp {
  initData: string;
  initDataUnsafe: Record<string, unknown>;
  version: string;
  platform: string;
  colorScheme: TelegramColorScheme;
  themeParams: TelegramThemeParams;
  isExpanded: boolean;
  viewportHeight: number;
  viewportStableHeight: number;
  ready: () => void;
  expand: () => void;
  close: () => void;
  isVersionAtLeast?: (version: string) => boolean;
  setHeaderColor: (color: string) => void;
  setBackgroundColor: (color: string) => void;
  onEvent: (eventType: string, eventHandler: () => void) => void;
  offEvent: (eventType: string, eventHandler: () => void) => void;
  HapticFeedback?: TelegramHapticFeedback;
  CloudStorage?: TelegramCloudStorage;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}
