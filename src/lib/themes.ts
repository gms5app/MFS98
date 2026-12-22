import type { FontOptionId, ThemePresetId } from '../types/mfs';

export interface ThemePreset {
  id: ThemePresetId;
  name: string;
  isDark: boolean;
  primary: string;
  secondary: string;
  accent: string;
  accentLight: string;
  accentDeep: string;
  bg: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  border: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'logo',
    name: 'MFS91 Logo',
    isDark: false,
    primary: '#0D61E8',
    secondary: '#131D64',
    accent: '#3A9DF3',
    accentLight: '#A3BBE8',
    accentDeep: '#2246AF',
    bg: '#F2F6FC',
    surface: '#FFFFFF',
    surfaceMuted: '#EBF2FB',
    text: '#101B42',
    textMuted: '#4C5F88',
    border: 'rgba(13, 97, 232, 0.14)',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    isDark: false,
    primary: '#087A50',
    secondary: '#064E3B',
    accent: '#D9B44A',
    accentLight: '#F0D98A',
    accentDeep: '#A8831F',
    bg: '#F8FAF9',
    surface: '#FFFFFF',
    surfaceMuted: '#EFF4F1',
    text: '#202B27',
    textMuted: '#64706A',
    border: 'rgba(8, 122, 80, 0.14)',
  },
  {
    id: 'red',
    name: 'Ruby Red',
    isDark: false,
    primary: '#991B1B',
    secondary: '#7F1D1D',
    accent: '#D9B44A',
    accentLight: '#F0D98A',
    accentDeep: '#A8831F',
    bg: '#FBF7F7',
    surface: '#FFFFFF',
    surfaceMuted: '#F5ECEC',
    text: '#2B1E1E',
    textMuted: '#735D5D',
    border: 'rgba(153, 27, 27, 0.14)',
  },
  {
    id: 'dark',
    name: 'Dark Night',
    isDark: true,
    primary: '#10B981',
    secondary: '#064E3B',
    accent: '#D9B44A',
    accentLight: '#F0D98A',
    accentDeep: '#A8831F',
    bg: '#0E1513',
    surface: '#16201D',
    surfaceMuted: '#1E2B27',
    text: '#F2F6F4',
    textMuted: '#9BA8A2',
    border: 'rgba(217, 180, 74, 0.18)',
  },
  {
    id: 'light',
    name: 'Pure Light',
    isDark: false,
    primary: '#1F2937',
    secondary: '#111827',
    accent: '#C9A238',
    accentLight: '#EAD389',
    accentDeep: '#94741B',
    bg: '#F9FAFB',
    surface: '#FFFFFF',
    surfaceMuted: '#F3F4F6',
    text: '#111827',
    textMuted: '#6B7280',
    border: 'rgba(17, 24, 39, 0.1)',
  },
  {
    id: 'blue',
    name: 'Royal Blue',
    isDark: false,
    primary: '#011A9C',
    secondary: '#0A2472',
    accent: '#D9B44A',
    accentLight: '#F0D98A',
    accentDeep: '#A8831F',
    bg: '#F6F8FC',
    surface: '#FFFFFF',
    surfaceMuted: '#ECF0F8',
    text: '#1B2235',
    textMuted: '#5D667D',
    border: 'rgba(1, 26, 156, 0.13)',
  },
  {
    id: 'gold',
    name: 'Royal Gold',
    isDark: false,
    primary: '#8B6914',
    secondary: '#5C4308',
    accent: '#D9B44A',
    accentLight: '#F4E3A3',
    accentDeep: '#7A5B0E',
    bg: '#FCFBF7',
    surface: '#FFFFFF',
    surfaceMuted: '#F6F1E2',
    text: '#2B2412',
    textMuted: '#73684B',
    border: 'rgba(139, 105, 20, 0.16)',
  },
  {
    id: 'purple',
    name: 'Amethyst',
    isDark: false,
    primary: '#5B21B6',
    secondary: '#3B0764',
    accent: '#D9B44A',
    accentLight: '#F0D98A',
    accentDeep: '#A8831F',
    bg: '#F9F7FC',
    surface: '#FFFFFF',
    surfaceMuted: '#F1ECF8',
    text: '#251C36',
    textMuted: '#6A5F7D',
    border: 'rgba(91, 33, 182, 0.13)',
  },
  {
    id: 'rose',
    name: 'Desert Rose',
    isDark: false,
    primary: '#9D174D',
    secondary: '#701A3C',
    accent: '#D9B44A',
    accentLight: '#F0D98A',
    accentDeep: '#A8831F',
    bg: '#FCF7F9',
    surface: '#FFFFFF',
    surfaceMuted: '#F6EBF0',
    text: '#2E1C24',
    textMuted: '#755B66',
    border: 'rgba(157, 23, 77, 0.13)',
  },
  {
    id: 'ocean',
    name: 'Deep Ocean',
    isDark: false,
    primary: '#0F766E',
    secondary: '#115E59',
    accent: '#D9B44A',
    accentLight: '#F0D98A',
    accentDeep: '#A8831F',
    bg: '#F5FAF9',
    surface: '#FFFFFF',
    surfaceMuted: '#E9F3F2',
    text: '#162C2B',
    textMuted: '#58706F',
    border: 'rgba(15, 118, 110, 0.14)',
  },
  {
    id: 'slate',
    name: 'Slate Steel',
    isDark: false,
    primary: '#334155',
    secondary: '#1E293B',
    accent: '#D9B44A',
    accentLight: '#F0D98A',
    accentDeep: '#A8831F',
    bg: '#F6F8FA',
    surface: '#FFFFFF',
    surfaceMuted: '#EBEEF2',
    text: '#1E293B',
    textMuted: '#64748B',
    border: 'rgba(51, 65, 85, 0.14)',
  },
];

export interface FontOption {
  id: FontOptionId;
  label: string;
  cssFamily: string;
  rtlFriendly?: boolean;
}

export const FONT_OPTIONS: FontOption[] = [
  { id: 'system', label: 'System Default (Bold)', cssFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif' },
  { id: 'inter', label: 'Inter', cssFamily: '"Inter", system-ui, sans-serif' },
  { id: 'montserrat', label: 'Montserrat', cssFamily: '"Montserrat", system-ui, sans-serif' },
  { id: 'plus_jakarta_sans', label: 'Plus Jakarta Sans', cssFamily: '"Plus Jakarta Sans", system-ui, sans-serif' },
  { id: 'poppins', label: 'Poppins', cssFamily: '"Poppins", system-ui, sans-serif' },
  { id: 'roboto', label: 'Roboto', cssFamily: '"Roboto", system-ui, sans-serif' },
  { id: 'open_sans', label: 'Open Sans', cssFamily: '"Open Sans", system-ui, sans-serif' },
  { id: 'lato', label: 'Lato', cssFamily: '"Lato", system-ui, sans-serif' },
  { id: 'noto_nastaliq', label: 'Noto Nastaliq Urdu', cssFamily: '"Noto Nastaliq Urdu", "Noto Naskh Arabic", serif', rtlFriendly: true },
  { id: 'naskh_arabic', label: 'Naskh Arabic', cssFamily: '"Noto Naskh Arabic", serif', rtlFriendly: true },
  { id: 'amiri', label: 'Amiri', cssFamily: '"Amiri", "Noto Naskh Arabic", serif', rtlFriendly: true },
  { id: 'georgia', label: 'Georgia', cssFamily: 'Georgia, Cambria, "Times New Roman", serif' },
  { id: 'monospace', label: 'Monospace', cssFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
];

export function getThemePreset(id: ThemePresetId): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0];
}

export function getFontOption(id: FontOptionId): FontOption {
  return FONT_OPTIONS.find((f) => f.id === id) ?? FONT_OPTIONS[3];
}
