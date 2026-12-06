import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Box,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Dices,
  Flame,
  FlaskConical,
  GraduationCap,
  Info,
  LayoutDashboard,
  Palette,
  Presentation,
  Scale,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export interface NavItem {
  path: string;
  label: string;
  icon: React.FC<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/football', label: 'Football Analytics', icon: CircleDot },
  { path: '/cricket', label: 'Cricket Analytics', icon: Flame },
  { path: '/basketball', label: 'Basketball Analytics', icon: Trophy },
  { path: '/prediction-lab', label: 'Match Prediction Lab', icon: FlaskConical },
  { path: '/simulator', label: 'Probability Simulator', icon: Dices },
  { path: '/players', label: 'Player Statistics', icon: Users },
  { path: '/demo', label: 'Interactive Demo', icon: Presentation },
  { path: '/3d-lab', label: '3D Probability Lab', icon: Box },
  { path: '/probability-vs-reality', label: 'Probability vs Reality', icon: Scale },
  { path: '/concepts', label: 'Probability Concepts', icon: BookOpen },
  { path: '/about', label: 'About Project', icon: Info },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { themeId, themes, setTheme, setIsThemeModalOpen } = useTheme();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const sidebarContent = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;

    return (
      <div
        className="h-full flex flex-col border-r border-theme-border select-none"
        style={{ backgroundColor: 'var(--bg-sidebar)' }}
      >
        {/* Top Brand Block */}
        <div className="p-4 border-b border-theme-border flex items-center justify-between gap-2">
          <div className={`flex items-center gap-3 min-w-0 ${isCollapsed ? 'justify-center w-full' : ''}`}>
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-white shadow-sm"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Activity className="w-5 h-5" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-lg tracking-tight text-theme-text">
                    SportiQ
                  </span>
                </div>
                <p className="text-[11px] text-theme-muted truncate">
                  Sports Probability & Analytics
                </p>
                <span
                  className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--accent-primary) 16%, transparent)',
                    color: 'var(--accent-secondary)',
                  }}
                >
                  <GraduationCap className="w-3 h-3" />
                  Academic Project
                </span>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-theme-muted hover:text-theme-text hover:bg-theme-elevated"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg text-theme-muted hover:text-theme-text hover:bg-theme-elevated shrink-0"
              title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => isMobile && onCloseMobile()}
                title={isCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isCollapsed ? 'justify-center' : ''
                  } ${
                    isActive
                      ? 'text-white shadow-sm'
                      : 'text-theme-muted hover:text-theme-text hover:bg-theme-elevated/60'
                  }`
                }
                style={({ isActive }) =>
                  isActive
                    ? {
                        backgroundColor: 'var(--accent-primary)',
                        color: '#ffffff',
                      }
                    : undefined
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Settings / Theme Quick Selector */}
        <div className="p-3 border-t border-theme-border space-y-2.5">
          {!isCollapsed ? (
            <>
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-theme-muted flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5" />
                  Theme Settings
                </span>
                <button
                  type="button"
                  onClick={() => setIsThemeModalOpen(true)}
                  className="text-[11px] font-semibold hover:underline"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  Customize
                </button>
              </div>
              <div className="flex items-center justify-between gap-1.5 px-1">
                {themes.map((t) => {
                  const active = t.id === themeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTheme(t.id)}
                      title={t.name}
                      aria-label={`Switch to ${t.name} theme`}
                      className="w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-transform hover:scale-105"
                      style={{
                        backgroundColor: t.colors.background,
                        borderColor: active ? t.colors.primary : t.colors.border,
                      }}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: t.colors.primary }}
                      />
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setIsThemeModalOpen(true)}
              title="Customize Appearance"
              aria-label="Customize Appearance"
              className="w-full p-2.5 rounded-xl flex items-center justify-center text-theme-muted hover:text-theme-text hover:bg-theme-elevated"
            >
              <Palette className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close navigation drawer backdrop"
            className="fixed inset-0 w-full h-full bg-black/60 backdrop-blur-sm cursor-default"
            onClick={onCloseMobile}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
