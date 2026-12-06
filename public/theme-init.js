(function initSportiqTheme() {
  try {
    var themes = {
      'midnight-blue': {
        '--bg-main': '#0B1120',
        '--bg-sidebar': '#111A2E',
        '--bg-card': '#172338',
        '--bg-elevated': '#1E2D47',
        '--accent-primary': '#3B82F6',
        '--accent-secondary': '#60A5FA',
        '--color-success': '#22C55E',
        '--color-warning': '#F59E0B',
        '--color-danger': '#EF4444',
        '--text-primary': '#F8FAFC',
        '--text-secondary': '#94A3B8',
        '--border-color': '#263449',
        '--shadow-color': 'rgba(2, 6, 23, 0.45)',
        colorScheme: 'dark',
      },
      'emerald-arena': {
        '--bg-main': '#071A17',
        '--bg-sidebar': '#0B2621',
        '--bg-card': '#12352D',
        '--bg-elevated': '#18443A',
        '--accent-primary': '#10B981',
        '--accent-secondary': '#34D399',
        '--color-success': '#4ADE80',
        '--color-warning': '#FBBF24',
        '--color-danger': '#FB7185',
        '--text-primary': '#ECFDF5',
        '--text-secondary': '#A7CDBE',
        '--border-color': '#245044',
        '--shadow-color': 'rgba(2, 20, 16, 0.5)',
        colorScheme: 'dark',
      },
      'purple-vision': {
        '--bg-main': '#130D24',
        '--bg-sidebar': '#1B1433',
        '--bg-card': '#261C43',
        '--bg-elevated': '#302454',
        '--accent-primary': '#8B5CF6',
        '--accent-secondary': '#A78BFA',
        '--color-success': '#34D399',
        '--color-warning': '#FBBF24',
        '--color-danger': '#F87171',
        '--text-primary': '#F5F3FF',
        '--text-secondary': '#B8A9D9',
        '--border-color': '#3B2D5E',
        '--shadow-color': 'rgba(10, 5, 25, 0.5)',
        colorScheme: 'dark',
      },
      'light-arena': {
        '--bg-main': '#F1F5F9',
        '--bg-sidebar': '#FFFFFF',
        '--bg-card': '#FFFFFF',
        '--bg-elevated': '#F8FAFC',
        '--accent-primary': '#2563EB',
        '--accent-secondary': '#3B82F6',
        '--color-success': '#16A34A',
        '--color-warning': '#D97706',
        '--color-danger': '#DC2626',
        '--text-primary': '#0F172A',
        '--text-secondary': '#64748B',
        '--border-color': '#E2E8F0',
        '--shadow-color': 'rgba(15, 23, 42, 0.08)',
        colorScheme: 'light',
      },
      'crimson-pro': {
        '--bg-main': '#170B10',
        '--bg-sidebar': '#241019',
        '--bg-card': '#351622',
        '--bg-elevated': '#431C2B',
        '--accent-primary': '#E11D48',
        '--accent-secondary': '#FB7185',
        '--color-success': '#22C55E',
        '--color-warning': '#F59E0B',
        '--color-danger': '#F43F5E',
        '--text-primary': '#FFF1F2',
        '--text-secondary': '#D4A3B0',
        '--border-color': '#512333',
        '--shadow-color': 'rgba(15, 4, 8, 0.5)',
        colorScheme: 'dark',
      },
    };
    var allowed = ['midnight-blue', 'emerald-arena', 'purple-vision', 'light-arena', 'crimson-pro'];
    var raw = window.localStorage ? window.localStorage.getItem('sportiq_theme') : null;
    var saved = raw && allowed.indexOf(raw) !== -1 ? raw : 'midnight-blue';
    var active = themes[saved];
    var root = document.documentElement;
    Object.keys(active).forEach(function (k) {
      if (k === 'colorScheme') {
        root.style.colorScheme = active[k];
      } else {
        root.style.setProperty(k, active[k]);
      }
    });
    root.setAttribute('data-theme', saved);
  } catch (_err) {
    // Fallback to CSS :root defaults when storage is blocked
  }
})();
