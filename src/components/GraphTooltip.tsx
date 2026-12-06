import React from 'react';

interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  unit?: string;
}

interface GraphTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
  valueSuffix?: string;
}

export const GraphTooltip: React.FC<GraphTooltipProps> = ({
  active,
  payload,
  label,
  valueSuffix = '',
}) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div
      className="rounded-xl px-3.5 py-2.5 text-xs shadow-lg border"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-color)',
        color: 'var(--text-primary)',
      }}
    >
      {label !== undefined && label !== '' && (
        <div className="font-semibold mb-1.5 text-theme-text border-b border-theme-border pb-1">
          {label}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-theme-muted">
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: entry.color || 'var(--accent-primary)' }}
              />
              {entry.name}
            </span>
            <span className="font-semibold tabular-nums text-theme-text">
              {entry.value}
              {entry.unit ?? valueSuffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
