import React, { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { useTheme } from '../context/ThemeContext';

export interface PlotlyTrace {
  type: string;
  [key: string]: unknown;
}

export interface PlotlyLayout {
  scene?: Record<string, unknown>;
  [key: string]: unknown;
}

interface Plotly3DChartProps {
  data: PlotlyTrace[];
  layout?: PlotlyLayout;
  height?: number;
  onPointClick?: (event: unknown) => void;
}

interface PlotlyElement extends HTMLDivElement {
  on?: (event: string, callback: (data: unknown) => void) => void;
  removeAllListeners?: (event: string) => void;
}

export const Plotly3DChart: React.FC<Plotly3DChartProps> = ({
  data,
  layout = {},
  height = 480,
  onPointClick,
}) => {
  const containerRef = useRef<PlotlyElement | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const mergedLayout: Record<string, unknown> = {
      paper_bgcolor: theme.colors.card,
      plot_bgcolor: theme.colors.card,
      font: {
        family: 'Inter, system-ui, sans-serif',
        color: theme.colors.textPrimary,
        size: 12,
      },
      margin: { l: 10, r: 10, t: 30, b: 10 },
      hoverlabel: {
        bgcolor: theme.colors.elevated,
        bordercolor: theme.colors.primary,
        font: {
          color: theme.colors.textPrimary,
          family: 'Inter, system-ui, sans-serif',
          size: 12,
        },
      },
      ...layout,
      scene: {
        bgcolor: theme.colors.background,
        ...(layout.scene || {}),
      },
    };

    void Plotly.react(el, data, mergedLayout, {
      responsive: true,
      displaylogo: false,
      modeBarButtonsToRemove: ['sendDataToCloud', 'lasso2d', 'select2d'],
    });

    if (el.removeAllListeners) {
      el.removeAllListeners('plotly_click');
    }
    if (onPointClick && el.on) {
      el.on('plotly_click', onPointClick);
    }
  }, [data, layout, theme, onPointClick]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ro = new ResizeObserver(() => {
      try {
        Plotly.Plots.resize(el);
      } catch {
        // ignore resize errors before mount completes
      }
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      try {
        Plotly.purge(el);
      } catch {
        // ignore cleanup
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: `${height}px` }}
      className="rounded-xl overflow-hidden border border-theme-border"
      role="img"
      aria-label="Interactive 3D probability visualization"
    />
  );
};
