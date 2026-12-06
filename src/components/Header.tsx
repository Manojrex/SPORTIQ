import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Palette, Presentation, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuditLog } from '../context/AuditLogContext';
import { useTheme } from '../context/ThemeContext';
import { NAV_ITEMS } from './Sidebar';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const location = useLocation();
  const { theme, setIsThemeModalOpen } = useTheme();
  const { events, setIsAuditDrawerOpen } = useAuditLog();

  const currentNav =
    NAV_ITEMS.find((n) => n.path === location.pathname) ?? NAV_ITEMS[0];

  return (
    <header
      className="sticky top-0 z-30 border-b border-theme-border px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-sidebar) 88%, transparent)',
      }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg border border-theme-border text-theme-text hover:bg-theme-elevated"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-bold text-theme-text truncate">
              {currentNav.label}
            </h1>
            <span
              className="hidden md:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border border-theme-border text-theme-muted"
              style={{ backgroundColor: 'var(--bg-elevated)' }}
            >
              <Sparkles className="w-3 h-3" style={{ color: 'var(--accent-primary)' }} />
              SPORTIQ
            </span>
          </div>
          <p className="text-xs text-theme-muted truncate">
            Turning Sports Statistics into Probability-Based Insights
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <Link
          to="/demo"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-theme-border bg-theme-elevated text-theme-text hover:border-theme-primary transition-colors"
        >
          <Presentation className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
          <span>Presentation Demo</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsAuditDrawerOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-theme-border bg-theme-card text-theme-text hover:border-theme-primary transition-colors"
          title="Open Security & Activity Audit Log"
          aria-label={`Open security audit log (${events.length} events)`}
        >
          <ShieldCheck className="w-4 h-4" style={{ color: 'var(--color-success)' }} />
          <span className="hidden md:inline">Audit Log</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-theme-elevated border border-theme-border tabular-nums">
            {events.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setIsThemeModalOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border border-theme-border bg-theme-card text-theme-text hover:border-theme-primary transition-colors"
          title="Header Settings: Customize Appearance"
          aria-label="Customize Appearance"
        >
          <Palette className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          <span className="hidden md:inline">{theme.name}</span>
        </button>
      </div>
    </header>
  );
};
