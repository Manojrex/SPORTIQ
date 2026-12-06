import React, { useEffect } from 'react';
import { Check, Palette, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeSelectorGrid: React.FC = () => {
  const { themeId, themes, setTheme } = useTheme();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5" role="radiogroup" aria-label="Theme selection">
      {themes.map((t) => {
        const isSelected = t.id === themeId;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => setTheme(t.id)}
            className="text-left rounded-xl p-4 border-2 transition-all relative group"
            style={{
              backgroundColor: t.colors.card,
              borderColor: isSelected ? t.colors.primary : t.colors.border,
              color: t.colors.textPrimary,
            }}
          >
            {isSelected && (
              <span
                className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center text-white"
                style={{ backgroundColor: t.colors.primary }}
                aria-hidden="true"
              >
                <Check className="w-3.5 h-3.5" />
              </span>
            )}

            <div className="flex items-center gap-2.5 mb-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center border"
                style={{
                  backgroundColor: t.colors.background,
                  borderColor: t.colors.border,
                }}
              >
                <div
                  className="w-3.5 h-3.5 rounded-full"
                  style={{ backgroundColor: t.colors.primary }}
                />
              </div>
              <div className="min-w-0 pr-6">
                <div className="font-semibold text-sm truncate" style={{ color: t.colors.textPrimary }}>
                  {t.name}
                </div>
                <div className="text-[11px] truncate" style={{ color: t.colors.textSecondary }}>
                  {t.description}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5 mt-3">
              <div className="space-y-1">
                <div
                  className="h-4 rounded border"
                  style={{ backgroundColor: t.colors.background, borderColor: t.colors.border }}
                />
                <span className="block text-[10px]" style={{ color: t.colors.textSecondary }}>
                  Bg
                </span>
              </div>
              <div className="space-y-1">
                <div
                  className="h-4 rounded border"
                  style={{ backgroundColor: t.colors.sidebar, borderColor: t.colors.border }}
                />
                <span className="block text-[10px]" style={{ color: t.colors.textSecondary }}>
                  Nav
                </span>
              </div>
              <div className="space-y-1">
                <div
                  className="h-4 rounded"
                  style={{ backgroundColor: t.colors.primary }}
                />
                <span className="block text-[10px]" style={{ color: t.colors.textSecondary }}>
                  Accent
                </span>
              </div>
              <div className="space-y-1">
                <div
                  className="h-4 rounded border"
                  style={{ backgroundColor: t.colors.textPrimary, borderColor: t.colors.border }}
                />
                <span className="block text-[10px]" style={{ color: t.colors.textSecondary }}>
                  Text
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export const ThemeModal: React.FC = () => {
  const { isThemeModalOpen, setIsThemeModalOpen } = useTheme();

  useEffect(() => {
    if (!isThemeModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsThemeModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isThemeModalOpen, setIsThemeModalOpen]);

  if (!isThemeModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close appearance settings backdrop"
        onClick={() => setIsThemeModalOpen(false)}
        className="fixed inset-0 w-full h-full cursor-default"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)', backdropFilter: 'blur(4px)' }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="theme-modal-title"
        className="relative z-10 sportiq-card w-full max-w-3xl p-6 space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="p-2.5 rounded-xl"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--accent-primary) 16%, transparent)',
                color: 'var(--accent-primary)',
              }}
            >
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 id="theme-modal-title" className="text-xl font-bold text-theme-text">
                Customize Appearance
              </h2>
              <p className="text-sm text-theme-muted">
                Choose your preferred SportiQ experience.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsThemeModalOpen(false)}
            className="p-2 rounded-lg hover:bg-theme-elevated text-theme-muted hover:text-theme-text transition-colors"
            aria-label="Close appearance settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <ThemeSelectorGrid />

        <div className="flex items-center justify-between pt-2 border-t border-theme-border text-xs text-theme-muted">
          <span>Theme changes apply immediately across charts, 3D graphs, and tables.</span>
          <button
            type="button"
            onClick={() => setIsThemeModalOpen(false)}
            className="sportiq-btn-primary px-4 py-2 text-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
