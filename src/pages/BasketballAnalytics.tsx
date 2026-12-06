import React, { useMemo, useState } from 'react';
import { Info, RotateCcw, Trophy } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard } from '../components/ChartCard';
import { GraphTooltip } from '../components/GraphTooltip';
import { ProbabilityBar } from '../components/ProbabilityBar';
import { ProbabilityCard } from '../components/ProbabilityCard';
import { useTheme } from '../context/ThemeContext';
import { BASKETBALL_DEMO_SAMPLE } from '../data/sampleStatistics';
import { BasketballInput } from '../types/sports';
import { calculateBasketballProbabilities } from '../utils/basketball';
import { validateBasketballInput } from '../utils/validation';

export const BasketballAnalytics: React.FC = () => {
  const { theme } = useTheme();
  const [input, setInput] = useState<BasketballInput>(BASKETBALL_DEMO_SAMPLE);

  const validation = useMemo(() => validateBasketballInput(input), [input]);
  const result = useMemo(
    () => calculateBasketballProbabilities(validation.value ?? input),
    [validation, input]
  );

  const chartData = [
    {
      team: input.homeTeam,
      winProbability: Number((result.homeWinProb * 100).toFixed(1)),
      expectedScore: result.expectedHomeScore,
    },
    {
      team: input.awayTeam,
      winProbability: Number((result.awayWinProb * 100).toFixed(1)),
      expectedScore: result.expectedAwayScore,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-theme-text">
            Basketball Match Probability Analyzer
          </h2>
          <p className="text-sm text-theme-muted mt-1">
            Simplified educational logistic model estimating expected score and win probability.
          </p>
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-theme-elevated border border-theme-border text-theme-muted">
          Educational Model — Not Equivalent to Pro Systems
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Inputs */}
        <div className="xl:col-span-5 sportiq-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-theme-border pb-3">
            <h3 className="font-semibold text-base text-theme-text flex items-center gap-2">
              <Trophy className="w-4 h-4" style={{ color: 'var(--color-warning)' }} />
              Team Metrics
            </h3>
            <button
              type="button"
              onClick={() => setInput(BASKETBALL_DEMO_SAMPLE)}
              className="text-xs text-theme-muted hover:text-theme-text inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {!validation.valid && validation.error && (
            <div
              role="alert"
              className="p-3 rounded-lg text-xs font-medium border"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--color-danger) 12%, transparent)',
                borderColor: 'var(--color-danger)',
                color: 'var(--color-danger)',
              }}
            >
              {validation.error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
              <span>Home Team</span>
              <input
                type="text"
                value={input.homeTeam}
                onChange={(e) => setInput({ ...input, homeTeam: e.target.value })}
                className="sportiq-input w-full"
              />
            </label>
            <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
              <span>Away Team</span>
              <input
                type="text"
                value={input.awayTeam}
                onChange={(e) => setInput({ ...input, awayTeam: e.target.value })}
                className="sportiq-input w-full"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
              <span>Home Avg Points (60–150)</span>
              <input
                type="number"
                min={60}
                max={150}
                step={0.5}
                value={input.homeAvgPoints}
                onChange={(e) =>
                  setInput({ ...input, homeAvgPoints: Number(e.target.value) })
                }
                className="sportiq-input w-full tabular-nums"
              />
            </label>
            <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
              <span>Away Avg Points (60–150)</span>
              <input
                type="number"
                min={60}
                max={150}
                step={0.5}
                value={input.awayAvgPoints}
                onChange={(e) =>
                  setInput({ ...input, awayAvgPoints: Number(e.target.value) })
                }
                className="sportiq-input w-full tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
              <span>Home Defensive Rating (Pts Allowed)</span>
              <input
                type="number"
                min={70}
                max={140}
                step={0.5}
                value={input.homeDefenseRating}
                onChange={(e) =>
                  setInput({ ...input, homeDefenseRating: Number(e.target.value) })
                }
                className="sportiq-input w-full tabular-nums"
              />
            </label>
            <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
              <span>Away Defensive Rating (Pts Allowed)</span>
              <input
                type="number"
                min={70}
                max={140}
                step={0.5}
                value={input.awayDefenseRating}
                onChange={(e) =>
                  setInput({ ...input, awayDefenseRating: Number(e.target.value) })
                }
                className="sportiq-input w-full tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-theme-muted font-medium">Home Recent Form</span>
                <span className="font-bold tabular-nums text-theme-text">
                  {input.homeForm}/10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={input.homeForm}
                onChange={(e) => setInput({ ...input, homeForm: Number(e.target.value) })}
                className="sportiq-slider w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-theme-muted font-medium">Away Recent Form</span>
                <span className="font-bold tabular-nums text-theme-text">
                  {input.awayForm}/10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={input.awayForm}
                onChange={(e) => setInput({ ...input, awayForm: Number(e.target.value) })}
                className="sportiq-slider w-full"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl border border-theme-border bg-theme-elevated">
            <div>
              <p className="text-sm font-medium text-theme-text">Home Court Advantage</p>
              <p className="text-xs text-theme-muted">Adds +3.2 expected points to home side</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={input.homeAdvantage}
              aria-label="Toggle home court advantage"
              onClick={() => setInput({ ...input, homeAdvantage: !input.homeAdvantage })}
              className="w-12 h-6 rounded-full transition-colors p-0.5 flex items-center"
              style={{
                backgroundColor: input.homeAdvantage
                  ? 'var(--accent-primary)'
                  : 'var(--border-color)',
                justifyContent: input.homeAdvantage ? 'flex-end' : 'flex-start',
              }}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </button>
          </div>
        </div>

        {/* Outputs */}
        <div className="xl:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ProbabilityCard
              label={`${input.homeTeam} Win Probability`}
              probability={result.homeWinProb * 100}
              subtitle={`Expected Score: ${result.expectedHomeScore}`}
              tone="primary"
              highlight={result.homeWinProb >= result.awayWinProb}
            />
            <ProbabilityCard
              label={`${input.awayTeam} Win Probability`}
              probability={result.awayWinProb * 100}
              subtitle={`Expected Score: ${result.expectedAwayScore}`}
              tone="danger"
              highlight={result.awayWinProb > result.homeWinProb}
            />
          </div>

          <div className="sportiq-card p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-xl bg-theme-elevated border border-theme-border">
                <p className="text-xs text-theme-muted">Expected Home Score</p>
                <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">
                  {result.expectedHomeScore}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-theme-elevated border border-theme-border">
                <p className="text-xs text-theme-muted">Expected Away Score</p>
                <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">
                  {result.expectedAwayScore}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-theme-elevated border border-theme-border">
                <p className="text-xs text-theme-muted">Expected Point Differential</p>
                <p
                  className="text-2xl font-bold tabular-nums mt-1"
                  style={{
                    color:
                      result.pointDifferential >= 0
                        ? 'var(--color-success)'
                        : 'var(--color-danger)',
                  }}
                >
                  {result.pointDifferential > 0 ? '+' : ''}
                  {result.pointDifferential} pts
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <ProbabilityBar
                label={`${input.homeTeam} Win`}
                percentage={result.homeWinProb * 100}
                tone="primary"
              />
              <ProbabilityBar
                label={`${input.awayTeam} Win`}
                percentage={result.awayWinProb * 100}
                tone="danger"
              />
            </div>
          </div>

          <ChartCard
            title="Probability Comparison Chart"
            subtitle="Logistic win probability comparison between Home and Away teams"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme.colors.border}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="team"
                    tick={{ fill: theme.colors.textSecondary, fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fill: theme.colors.textSecondary, fontSize: 12 }}
                  />
                  <Tooltip content={<GraphTooltip valueSuffix="%" />} />
                  <Bar
                    dataKey="winProbability"
                    name="Win Probability"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={72}
                  >
                    <Cell fill={theme.colors.primary} />
                    <Cell fill={theme.colors.danger} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>

      <div className="sportiq-card p-5 space-y-2">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          <h3 className="font-semibold text-base text-theme-text">
            Statistical Explanation & Scope Notice
          </h3>
        </div>
        <p className="text-sm text-theme-muted leading-relaxed">
          Expected team scores blend each team&apos;s scoring average (55%) with the opponent&apos;s
          defensive points allowed (45%), adjusted for recent form and home court advantage. The
          expected point differential (Δ = {result.pointDifferential} pts) is mapped to a win
          probability via the logistic model{' '}
          <code className="px-1.5 py-0.5 rounded bg-theme-elevated text-theme-text font-mono text-xs">
            P = 1 / (1 + e^(-Δ / 7.5))
          </code>
          . This simplified classroom model is for educational demonstration only and is not
          equivalent to professional sports prediction systems.
        </p>
      </div>
    </div>
  );
};
