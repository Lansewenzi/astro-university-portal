import { clientStrings, getClientLocale } from '../../i18n/client';

export function initThemeToggle(): void {
  const toggleBtn = document.getElementById('themeToggleBtn');
  if (!toggleBtn) return;

  const strings = clientStrings[getClientLocale()];
  const root = document.documentElement;

  const syncButtonState = (theme: 'dark' | 'light') => {
    const isDark = theme === 'dark';
    const label = isDark ? strings.themeToggleToLight : strings.themeToggleToDark;
    toggleBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    toggleBtn.setAttribute('aria-label', label);
    toggleBtn.setAttribute('title', label);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', isDark ? '#0F172A' : '#002A5C');
  };

  const getCurrentTheme = (): 'dark' | 'light' => {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') {
      return root.dataset.theme;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };

  syncButtonState(getCurrentTheme());

  toggleBtn.addEventListener('click', () => {
    const nextTheme: 'dark' | 'light' = getCurrentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = nextTheme;
    try {
      localStorage.setItem('git-theme', nextTheme);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    syncButtonState(nextTheme);
  });

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', e => {
    try {
      const saved = localStorage.getItem('git-theme');
      if (saved === 'dark' || saved === 'light') return;
    } catch {
      // Ignore storage access errors
    }
    const nextTheme: 'dark' | 'light' = e.matches ? 'dark' : 'light';
    root.dataset.theme = nextTheme;
    syncButtonState(nextTheme);
  });
}
