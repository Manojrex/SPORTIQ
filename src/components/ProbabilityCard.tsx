import React from 'react';

interface ProbabilityCardProps {
  label: string;
  probability: number; // 0 to 100
  subtitle?: string;
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'secondary';
  highlight?: boolean;
}

export const ProbabilityCard: React.FC<ProbabilityCardProps> = ({
  label,
  probability,
  subtitle,
  tone = 'primary',
  highlight = false,
}) => {
  const toneColorMap: Record<NonNullable<ProbabilityCardProps['tone']>, string> = {
    primary: 'var(--accent-primary)',
    secondary: 'var(--accent-secondary)',
    success: 'var(--color-success)',
    warning: 'var(--color-warning)',
    danger: 'var(--color-danger)',
  };

  const color = toneColorMap[tone];
  const safeProb = Number.isFinite(probability)
    ? Math.min(100, Math.max(0, probability))
    : 0;

  return (
    <div
      className="rounded-xl p-4 border transition-all"
      style={{
        backgroundColor: highlight
          ? `color-mix(in srgb, ${color} 12%, var(--bg-card))`
          : 'var(--bg-elevated)',
        borderColor: highlight ? color : 'var(--border-color)',
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-theme-muted">
          {label}
        </span>
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{ backgroundColor: color }}
        />
      </div>
      <div
        className="text-2xl sm:text-3xl font-bold tabular-nums"
        style={{ color: highlight ? color : 'var(--text-primary)' }}
      >
        {safeProb.toFixed(1)}%
      </div>
      {subtitle && <p className="text-xs text-theme-muted mt-1">{subtitle}</p>}
    </div>
  );
};
