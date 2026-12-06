import React from 'react';

interface ProbabilityBarProps {
  label: string;
  percentage: number; // 0 to 100
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'secondary';
  rightText?: string;
}

export const ProbabilityBar: React.FC<ProbabilityBarProps> = ({
  label,
  percentage,
  tone = 'primary',
  rightText,
}) => {
  const toneColorMap: Record<NonNullable<ProbabilityBarProps['tone']>, string> = {
    primary: 'var(--accent-primary)',
    secondary: 'var(--accent-secondary)',
    success: 'var(--color-success)',
    warning: 'var(--color-warning)',
    danger: 'var(--color-danger)',
  };

  const color = toneColorMap[tone];
  const safePct = Number.isFinite(percentage)
    ? Math.min(100, Math.max(0, percentage))
    : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-theme-text">{label}</span>
        <span className="font-semibold tabular-nums" style={{ color }}>
          {rightText ?? `${safePct.toFixed(1)}%`}
        </span>
      </div>
      <div
        className="w-full h-3 rounded-full overflow-hidden"
        style={{ backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-color)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${safePct}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
};
