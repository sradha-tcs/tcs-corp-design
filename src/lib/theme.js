export function getInitialTheme(environment) {
  try {
    const saved = environment.localStorage.getItem('tcs.theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {}
  return environment.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme, environment) {
  environment.document.documentElement.dataset.theme = theme;
  environment.document.documentElement.style.colorScheme = theme;
}

export function saveTheme(theme, environment) {
  applyTheme(theme, environment);
  try {
    environment.localStorage.setItem('tcs.theme', theme);
  } catch {}
}