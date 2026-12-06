import React, { useEffect, useState } from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  subtitle?: string;
  badge?: string;
  icon: LucideIcon;
  accent?: 'primary' | 'success' | 'warning' | 'danger' | 'secondary';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  subtitle,
  badge,
  icon: Icon,
  accent = 'primary',
}) => {
  const [displayValue, setDisplayValue] = useState<number>(0);

  useEffect(() => {
    let rafId = 0;
    const duration = 650;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(value * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  const accentVarMap: Record<NonNullable<StatCardProps['accent']>, string> = {
    primary: 'var(--accent-primary)',
    secondary: 'var(--accent-secondary)',
    success: 'var(--color-success)',
    warning: 'var(--color-warning)',
    danger: 'var(--color-danger)',
  };

  const accentColor = accentVarMap[accent];
  const formatted =
    decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.round(displayValue).toLocaleString();

  return (
    <div className="sportiq-card p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-theme-muted">
            {title}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-theme-text tabular-nums">
            {prefix}
            {formatted}
            {suffix}
          </p>
        </div>
        <div
          className="p-2.5 rounded-xl shrink-0"
          style={{
            backgroundColor: `color-mix(in srgb, ${accentColor} 15%, transparent)`,
            color: accentColor,
          }}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 border-t border-theme-border/60">
        <span className="text-xs text-theme-muted">{subtitle}</span>
        {badge && (
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
            style={{
              backgroundColor: `color-mix(in srgb, ${accentColor} 14%, transparent)`,
              color: accentColor,
            }}
          >
            {badge}
          </span>
        )}
      </div>
    </div>
  );
};
