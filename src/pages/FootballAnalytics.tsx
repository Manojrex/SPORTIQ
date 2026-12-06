import React, { useState } from 'react';
import { Calculator, Info, RotateCcw, Shield, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard } from '../components/ChartCard';
import { GraphTooltip } from '../components/GraphTooltip';
import { ProbabilityBar } from '../components/ProbabilityBar';
import { ProbabilityCard } from '../components/ProbabilityCard';
import { ScorelineHeatmap } from '../components/ScorelineHeatmap';
import { useOptionalAuditLog } from '../context/AuditLogContext';
import { useTheme } from '../context/ThemeContext';
import { FOOTBALL_PRESETS } from '../data/sampleStatistics';
import { FootballInput, FootballPredictionResult } from '../types/sports';
import { calculateFootballProbabilities } from '../utils/football';
import { validateFootballInput } from '../utils/validation';

const DEFAULT_FOOTBALL_INPUT: FootballInput = { ...FOOTBALL_PRESETS[0].data };

export const FootballAnalytics: React.FC = () => {
  const { theme } = useTheme();
  const audit = useOptionalAuditLog();
  const [form, setForm] = useState<FootballInput>(DEFAULT_FOOTBALL_INPUT);
  const [result, setResult] = useState<FootballPredictionResult>(() =>
    calculateFootballProbabilities(DEFAULT_FOOTBALL_INPUT)
  );
  const [error, setError] = useState<string | null>(null);

  const validateAndCalculate = (nextInput: FootballInput) => {
    const validated = validateFootballInput(nextInput);
    if (!validated.valid || !validated.value) {
      const msg = validated.error ?? 'Invalid football match parameters.';
      setError(msg);
      audit?.recordEvent('VALIDATION_REJECTED', 'FOOTBALL_INPUT_REJECTED', msg, 'WARN');
      return;
    }
    setError(null);
    const prediction = calculateFootballProbabilities(validated.value);
    setResult(prediction);
    audit?.recordEvent(
      'MODEL_CALCULATION',
      'FOOTBALL_POISSON_CALCULATED',
      `${validated.value.homeTeam} vs ${validated.value.awayTeam}: ${(prediction.homeWinProb * 100).toFixed(1)}% / ${(prediction.drawProb * 100).toFixed(1)}% / ${(prediction.awayWinProb * 100).toFixed(1)}%`
    );
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    validateAndCalculate(form);
  };

  const handleReset = () => {
    setForm(DEFAULT_FOOTBALL_INPUT);
    setError(null);
    setResult(calculateFootballProbabilities(DEFAULT_FOOTBALL_INPUT));
  };

  const applyPreset = (data: FootballInput) => {
    setForm({ ...data });
    setError(null);
    setResult(calculateFootballProbabilities(data));
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Presets */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-theme-text">
            Football Match Probability Analyzer
          </h2>
          <p className="text-sm text-theme-muted mt-1">
            Poisson goal-expectation model across 121 scoreline combinations (0–10 goals per
            team).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FOOTBALL_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset.data)}
              className="sportiq-btn-secondary px-3 py-1.5 text-xs"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Input Form */}
        <form onSubmit={handleCalculate} className="xl:col-span-5 sportiq-card p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-theme-border pb-3">
            <h3 className="font-semibold text-base text-theme-text flex items-center gap-2">
              <Shield className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              Match Parameters
            </h3>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs text-theme-muted hover:text-theme-text inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {error && (
            <div
              className="p-3 rounded-lg text-xs font-medium border"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--color-danger) 12%, transparent)',
                borderColor: 'var(--color-danger)',
                color: 'var(--color-danger)',
              }}
            >
              {error}
            </div>
          )}

          {/* Team Names */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
              <span>Home Team Name</span>
              <input
                type="text"
                value={form.homeTeam}
                onChange={(e) => setForm({ ...form, homeTeam: e.target.value })}
                className="sportiq-input w-full"
                placeholder="Home Team"
              />
            </label>
            <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
              <span>Away Team Name</span>
              <input
                type="text"
                value={form.awayTeam}
                onChange={(e) => setForm({ ...form, awayTeam: e.target.value })}
                className="sportiq-input w-full"
                placeholder="Away Team"
              />
            </label>
          </div>

          {/* Strengths 1-100 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-theme-muted font-medium">Home Team Strength</span>
                <span className="font-bold tabular-nums text-theme-text">
                  {form.homeStrength}/100
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={form.homeStrength}
                onChange={(e) =>
                  setForm({ ...form, homeStrength: Number(e.target.value) })
                }
                className="sportiq-slider w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-theme-muted font-medium">Away Team Strength</span>
                <span className="font-bold tabular-nums text-theme-text">
                  {form.awayStrength}/100
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={form.awayStrength}
                onChange={(e) =>
                  setForm({ ...form, awayStrength: Number(e.target.value) })
                }
                className="sportiq-slider w-full"
              />
            </div>
          </div>

          {/* Recent Form 1-10 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-theme-muted font-medium">Home Recent Form</span>
                <span className="font-bold tabular-nums text-theme-text">
                  {form.homeForm}/10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={form.homeForm}
                onChange={(e) => setForm({ ...form, homeForm: Number(e.target.value) })}
                className="sportiq-slider w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-theme-muted font-medium">Away Recent Form</span>
                <span className="font-bold tabular-nums text-theme-text">
                  {form.awayForm}/10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={form.awayForm}
                onChange={(e) => setForm({ ...form, awayForm: Number(e.target.value) })}
                className="sportiq-slider w-full"
              />
            </div>
          </div>

          {/* Avg Goals Per Match 0-5 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
              <span>Home Goals Per Match (0–5)</span>
              <input
                type="number"
                min={0}
                max={5}
                step={0.1}
                value={form.homeAvgGoals}
                onChange={(e) =>
                  setForm({ ...form, homeAvgGoals: Number(e.target.value) })
                }
                className="sportiq-input w-full tabular-nums"
              />
            </label>
            <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
              <span>Away Goals Per Match (0–5)</span>
              <input
                type="number"
                min={0}
                max={5}
                step={0.1}
                value={form.awayAvgGoals}
                onChange={(e) =>
                  setForm({ ...form, awayAvgGoals: Number(e.target.value) })
                }
                className="sportiq-input w-full tabular-nums"
              />
            </label>
          </div>

          {/* Defensive Strength 1-10 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-theme-muted font-medium">
                  Home Defensive Strength
                </span>
                <span className="font-bold tabular-nums text-theme-text">
                  {form.homeDefense}/10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={form.homeDefense}
                onChange={(e) =>
                  setForm({ ...form, homeDefense: Number(e.target.value) })
                }
                className="sportiq-slider w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-theme-muted font-medium">
                  Away Defensive Strength
                </span>
                <span className="font-bold tabular-nums text-theme-text">
                  {form.awayDefense}/10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={form.awayDefense}
                onChange={(e) =>
                  setForm({ ...form, awayDefense: Number(e.target.value) })
                }
                className="sportiq-slider w-full"
              />
            </div>
          </div>

          {/* Home Advantage Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-theme-border bg-theme-elevated">
            <div>
              <p className="text-sm font-medium text-theme-text">Home Advantage</p>
              <p className="text-xs text-theme-muted">
                Applies +14% expected goal multiplier for home venue
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.homeAdvantage}
              aria-label="Toggle home advantage"
              onClick={() => setForm({ ...form, homeAdvantage: !form.homeAdvantage })}
              className="w-12 h-6 rounded-full transition-colors p-0.5 flex items-center"
              style={{
                backgroundColor: form.homeAdvantage
                  ? 'var(--accent-primary)'
                  : 'var(--border-color)',
                justifyContent: form.homeAdvantage ? 'flex-end' : 'flex-start',
              }}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </button>
          </div>

          <button
            type="submit"
            className="sportiq-btn-primary w-full py-2.5 text-sm inline-flex items-center justify-center gap-2"
          >
            <Calculator className="w-4 h-4" />
            <span>Calculate Match Probability</span>
          </button>
        </form>

        {/* Results Panel */}
        <div className="xl:col-span-7 space-y-6">
          {/* Win / Draw / Loss Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ProbabilityCard
              label={`${form.homeTeam} Win`}
              probability={result.homeWinProb * 100}
              subtitle={`Expected Goals (λ): ${result.homeExpectedGoals.toFixed(2)}`}
              tone="primary"
              highlight={
                result.homeWinProb >= result.drawProb &&
                result.homeWinProb >= result.awayWinProb
              }
            />
            <ProbabilityCard
              label="Draw"
              probability={result.drawProb * 100}
              subtitle="Equal scorelines summed"
              tone="warning"
              highlight={
                result.drawProb > result.homeWinProb &&
                result.drawProb > result.awayWinProb
              }
            />
            <ProbabilityCard
              label={`${form.awayTeam} Win`}
              probability={result.awayWinProb * 100}
              subtitle={`Expected Goals (λ): ${result.awayExpectedGoals.toFixed(2)}`}
              tone="danger"
              highlight={
                result.awayWinProb > result.homeWinProb &&
                result.awayWinProb > result.drawProb
              }
            />
          </div>

          {/* Expected Goals & Most Likely Scoreline Summary */}
          <div className="sportiq-card p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-xl bg-theme-elevated border border-theme-border">
                <p className="text-xs text-theme-muted">Expected Home Goals (λH)</p>
                <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">
                  {result.homeExpectedGoals.toFixed(2)}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-theme-elevated border border-theme-border">
                <p className="text-xs text-theme-muted">Expected Away Goals (λA)</p>
                <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">
                  {result.awayExpectedGoals.toFixed(2)}
                </p>
              </div>
              <div
                className="p-3.5 rounded-xl border"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--color-success) 12%, var(--bg-elevated))',
                  borderColor: 'var(--color-success)',
                }}
              >
                <p className="text-xs font-medium" style={{ color: 'var(--color-success)' }}>
                  Most Likely Scoreline
                </p>
                <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">
                  {result.mostLikelyScoreline.homeGoals} – {result.mostLikelyScoreline.awayGoals}
                  <span className="text-sm font-semibold text-theme-muted ml-2">
                    ({(result.mostLikelyScoreline.probability * 100).toFixed(1)}%)
                  </span>
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <ProbabilityBar
                label={`${form.homeTeam} Win Probability`}
                percentage={result.homeWinProb * 100}
                tone="primary"
              />
              <ProbabilityBar
                label="Draw Probability"
                percentage={result.drawProb * 100}
                tone="warning"
              />
              <ProbabilityBar
                label={`${form.awayTeam} Win Probability`}
                percentage={result.awayWinProb * 100}
                tone="danger"
              />
            </div>
          </div>

          {/* Goal Distribution Chart */}
          <ChartCard
            title="Goal Distribution Chart"
            subtitle="Individual Poisson probability P(X = k) of scoring 0 to 7 goals"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={result.goalDistribution}
                  margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme.colors.border}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="goals"
                    tickFormatter={(v) => `${v}g`}
                    tick={{ fill: theme.colors.textSecondary, fontSize: 12 }}
                    axisLine={{ stroke: theme.colors.border }}
                    tickLine={false}
                  />
                  <YAxis
                    unit="%"
                    tick={{ fill: theme.colors.textSecondary, fontSize: 12 }}
                    axisLine={{ stroke: theme.colors.border }}
                    tickLine={false}
                  />
                  <Tooltip content={<GraphTooltip valueSuffix="%" />} />
                  <Legend wrapperStyle={{ fontSize: '12px', color: theme.colors.textSecondary }} />
                  <Bar
                    dataKey="homeProb"
                    name={form.homeTeam}
                    fill={theme.colors.primary}
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="awayProb"
                    name={form.awayTeam}
                    fill={theme.colors.danger}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Scoreline Matrix Heatmap */}
      <ChartCard
        title="Scoreline Probability Matrix"
        subtitle="Joint Poisson probability P(Home = h, Away = a) = P(Home = h) × P(Away = a)"
        action={
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-theme-elevated border border-theme-border text-theme-secondary">
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--color-success)' }} />
            Normalized 0–10 Grid
          </span>
        }
      >
        <ScorelineHeatmap
          matrix={result.matrix}
          homeTeam={form.homeTeam}
          awayTeam={form.awayTeam}
          mostLikely={result.mostLikelyScoreline}
          maxDisplayGoals={6}
        />
      </ChartCard>

      {/* Mathematical Explanation */}
      <div className="sportiq-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          <h3 className="font-semibold text-base text-theme-text">
            Mathematical Explanation: Poisson Distribution Model
          </h3>
        </div>
        <p className="text-sm text-theme-muted leading-relaxed">
          Football goal scoring is modeled as two independent Poisson processes with expected
          goal rates{' '}
          <code className="px-1.5 py-0.5 rounded bg-theme-elevated text-theme-text font-mono text-xs">
            λ_H = {result.homeExpectedGoals.toFixed(2)}
          </code>{' '}
          and{' '}
          <code className="px-1.5 py-0.5 rounded bg-theme-elevated text-theme-text font-mono text-xs">
            λ_A = {result.awayExpectedGoals.toFixed(2)}
          </code>
          . Each rate adjusts the team&apos;s average goals by attack strength, opponent defense
          rating, recent form, and home venue multiplier. For any goal count k:
        </p>
        <div className="p-3.5 rounded-xl bg-theme-elevated border border-theme-border font-mono text-xs sm:text-sm text-theme-text">
          P(X = k) = (λ^k × e^(-λ)) / k! &nbsp;|&nbsp; P(H = h, A = a) = P(H = h) × P(A = a)
        </div>
        <p className="text-xs text-theme-muted">
          Home Win probability sums all matrix cells where h &gt; a, Draw sums h = a, and Away Win
          sums h &lt; a, normalized over the 0–10 goal range so total probability equals 100%.
        </p>
      </div>
    </div>
  );
};
