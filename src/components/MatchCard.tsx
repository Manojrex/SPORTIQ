import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ProbabilityBar } from './ProbabilityBar';

interface MatchCardProps {
  homeTeam: string;
  homeInitials: string;
  awayTeam: string;
  awayInitials: string;
  league: string;
  homeWinProb: number;
  drawProb?: number;
  awayWinProb: number;
  note?: string;
  onAnalyze?: () => void;
  actionLabel?: string;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  homeTeam,
  homeInitials,
  awayTeam,
  awayInitials,
  league,
  homeWinProb,
  drawProb,
  awayWinProb,
  note,
  onAnalyze,
  actionLabel = 'Match Analysis',
}) => {
  return (
    <div className="sportiq-card p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-theme-elevated text-theme-secondary border border-theme-border">
          {league}
        </span>
        {note && <span className="text-xs text-theme-muted">{note}</span>}
      </div>

      {/* Matchup header */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm shrink-0"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent-primary) 18%, transparent)',
              color: 'var(--accent-primary)',
              border: '1px solid color-mix(in srgb, var(--accent-primary) 40%, transparent)',
            }}
          >
            {homeInitials}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-theme-muted uppercase">Home</p>
            <p className="font-bold text-base sm:text-lg text-theme-text truncate">{homeTeam}</p>
          </div>
        </div>

        <div className="px-3 py-1 rounded-lg bg-theme-elevated border border-theme-border text-xs font-bold text-theme-muted">
          VS
        </div>

        <div className="flex items-center justify-end gap-3 text-right">
          <div className="min-w-0">
            <p className="text-xs text-theme-muted uppercase">Away</p>
            <p className="font-bold text-base sm:text-lg text-theme-text truncate">{awayTeam}</p>
          </div>
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm shrink-0"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--color-danger) 18%, transparent)',
              color: 'var(--color-danger)',
              border: '1px solid color-mix(in srgb, var(--color-danger) 40%, transparent)',
            }}
          >
            {awayInitials}
          </div>
        </div>
      </div>

      {/* Probability bars */}
      <div className="space-y-3">
        <ProbabilityBar label={`${homeTeam} Win`} percentage={homeWinProb} tone="primary" />
        {typeof drawProb === 'number' && (
          <ProbabilityBar label="Draw" percentage={drawProb} tone="warning" />
        )}
        <ProbabilityBar label={`${awayTeam} Win`} percentage={awayWinProb} tone="danger" />
      </div>

      {onAnalyze && (
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onAnalyze}
            className="sportiq-btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
