import { progress } from '../lib/progress.ts';
type SitePreferences = { theme?: string; font?: number };
const preferenceKey = 'cuentos:preferencias';
const validThemes = ['light', 'warm', 'dark'] as const;
const themeColors = { light: '#f0f5f7', warm: '#eee0c2', dark: '#102a43' };

function readPreferences(): SitePreferences {
  try {
    const value = JSON.parse(progress.getItem(preferenceKey) ?? '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}

function applyTheme(preferred?: string) {
  const saved = readPreferences();
  const theme = validThemes.find(candidate => candidate === preferred) ?? validThemes.find(candidate => candidate === saved.theme) ?? 'light';
  document.documentElement.dataset.theme = theme;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', themeColors[theme]);
  document.querySelectorAll<HTMLButtonElement>('[data-theme-choice]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme));
  });
}

applyTheme();
document.querySelectorAll<HTMLButtonElement>('[data-theme-choice]').forEach(button => {
  button.addEventListener('click', () => {
    const latest = readPreferences();
    const theme = validThemes.find(candidate => candidate === button.dataset.themeChoice);
    if (!theme) return;
    try { progress.setItem(preferenceKey, JSON.stringify({ ...latest, theme })); } catch {}
    applyTheme(theme);
    const picker = button.closest<HTMLDetailsElement>('[data-color-picker]');
    if (picker) {
      picker.open = false;
      picker.querySelector<HTMLElement>('summary')?.focus();
    }
  });
});
document.addEventListener('click', event => {
  document.querySelectorAll<HTMLDetailsElement>('[data-color-picker][open]').forEach(picker => {
    if (event.target instanceof Node && !picker.contains(event.target)) picker.open = false;
  });
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  document.querySelectorAll<HTMLDetailsElement>('[data-color-picker][open]').forEach(picker => {
    picker.open = false;
    picker.querySelector<HTMLElement>('summary')?.focus();
  });
});
window.addEventListener('storage', event => { if (event.key === progress.key(preferenceKey)) applyTheme(); });
