import React, { useState } from 'react';
import { ScorelineCell } from '../types/sports';
import { useTheme } from '../context/ThemeContext';

interface ScorelineHeatmapProps {
  matrix: ScorelineCell[][];
  homeTeam: string;
  awayTeam: string;
  mostLikely: { homeGoals: number; awayGoals: number; probability: number };
  maxDisplayGoals?: number;
}

export const ScorelineHeatmap: React.FC<ScorelineHeatmapProps> = ({
  matrix,
  homeTeam,
  awayTeam,
  mostLikely,
  maxDisplayGoals = 6,
}) => {
  const { theme } = useTheme();
  const [hoveredCell, setHoveredCell] = useState<ScorelineCell | null>(null);

  const maxProb = Math.max(mostLikely.probability, 0.01);
  const displayRange = Array.from(
    { length: Math.min(maxDisplayGoals + 1, matrix.length) },
    (_, i) => i
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-theme-muted">
          Rows: <strong className="text-theme-text">{homeTeam}</strong> goals | Columns:{' '}
          <strong className="text-theme-text">{awayTeam}</strong> goals
        </span>
        <span
          className="px-2.5 py-1 rounded-full font-semibold"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--color-success) 16%, transparent)',
            color: 'var(--color-success)',
          }}
        >
          Most Likely: {mostLikely.homeGoals} - {mostLikely.awayGoals} (
          {(mostLikely.probability * 100).toFixed(1)}%)
        </span>
      </div>

      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <table className="w-full border-collapse text-center text-xs tabular-nums">
            <thead>
              <tr>
                <th className="p-2 text-theme-muted font-semibold border border-theme-border bg-theme-elevated">
                  H \ A
                </th>
                {displayRange.map((a) => (
                  <th
                    key={a}
                    className="p-2 font-semibold border border-theme-border bg-theme-elevated text-theme-text"
                  >
                    {a}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayRange.map((h) => (
                <tr key={h}>
                  <th className="p-2 font-semibold border border-theme-border bg-theme-elevated text-theme-text">
                    {h}
                  </th>
                  {displayRange.map((a) => {
                    const cell = matrix[h]?.[a];
                    const prob = cell?.probability ?? 0;
                    const pct = prob * 100;
                    const intensity = Math.min(1, prob / maxProb);
                    const isBest =
                      h === mostLikely.homeGoals && a === mostLikely.awayGoals;

                    const bgColor = isBest
                      ? 'var(--color-success)'
                      : `color-mix(in srgb, var(--accent-primary) ${Math.round(
                          8 + intensity * 72
                        )}%, var(--bg-main))`;

                    const textColor =
                      isBest || intensity > 0.52
                        ? '#FFFFFF'
                        : theme.colors.textPrimary;

                    return (
                      <td
                        key={`${h}-${a}`}
                        onMouseEnter={() => cell && setHoveredCell(cell)}
                        onMouseLeave={() => setHoveredCell(null)}
                        className="p-2 border transition-transform cursor-pointer relative"
                        style={{
                          backgroundColor: bgColor,
                          color: textColor,
                          borderColor: isBest
                            ? 'var(--color-success)'
                            : 'var(--border-color)',
                          fontWeight: isBest ? 700 : 500,
                          boxShadow: isBest
                            ? 'inset 0 0 0 2px #ffffff88'
                            : undefined,
                        }}
                        title={`${homeTeam} ${h} - ${a} ${awayTeam}: ${pct.toFixed(2)}%`}
                      >
                        {pct.toFixed(1)}%
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div
        className="px-3.5 py-2 rounded-lg border border-theme-border text-xs flex flex-wrap items-center justify-between gap-2"
        style={{ backgroundColor: 'var(--bg-elevated)' }}
      >
        {hoveredCell ? (
          <span>
            Hovered Scoreline:{' '}
            <strong className="text-theme-text">
              {homeTeam} {hoveredCell.homeGoals} - {hoveredCell.awayGoals} {awayTeam}
            </strong>{' '}
            | Probability:{' '}
            <strong style={{ color: 'var(--accent-secondary)' }}>
              {(hoveredCell.probability * 100).toFixed(2)}%
            </strong>
          </span>
        ) : (
          <span className="text-theme-muted">
            Hover over any cell in the 0–{maxDisplayGoals} goal matrix to inspect exact
            Poisson scoreline probabilities (computed across 0–10 goals).
          </span>
        )}
      </div>
    </div>
  );
};
