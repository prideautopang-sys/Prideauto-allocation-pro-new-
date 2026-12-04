export type UiThemeType = 'original' | 'neumorphism';

export interface UiThemeOption {
  id: UiThemeType;
  name: string;
  subtitle: string;
  description: string;
  accentHex: string;
}

export const DEFAULT_UI_THEME: UiThemeType = 'original';

export const UI_THEMES: UiThemeOption[] = [
  {
    id: 'original',
    name: 'UI Original',
    subtitle: 'ดีไซน์มาตรฐานของระบบ',
    description: 'หน้าตาสว่างคมชัด โทนสีฟ้า Sky Blue ตามรูปแบบเดิมของระบบ พร้อมการใช้งานทุกฟังก์ชันครบถ้วน',
    accentHex: '#0284c7',
  },
  {
    id: 'neumorphism',
    name: 'Neumorphism',
    subtitle: 'Soft UI โทนสีฟ้า-เทานุ่มนวล',
    description: 'พื้นผิวและปุ่มแบบนูน-บุ๋มมีมิติแสงเงา โทนสีฟ้าอ่อน #EAF1F8 ตัดด้วยปุ่มและไอคอนสีฟ้า #5588E2',
    accentHex: '#5588e2',
  },
];

const UI_STORAGE_KEY = 'app_ui_theme';

export const isValidUiTheme = (val: unknown): val is UiThemeType => {
  return val === 'original' || val === 'neumorphism';
};

export const getStoredUiTheme = (): UiThemeType => {
  try {
    const saved = localStorage.getItem(UI_STORAGE_KEY);
    if (isValidUiTheme(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_UI_THEME;
};

export const saveLocalUiTheme = (theme: UiThemeType) => {
  try {
    localStorage.setItem(UI_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write errors
  }
};

export const applyUiThemeToDocument = (theme: UiThemeType) => {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.uiTheme = theme;
  }
};
