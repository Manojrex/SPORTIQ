import React, { useMemo, useState } from 'react';
import { AlertCircle, Calculator, Flame, Info, RotateCcw } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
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
import { CRICKET_DEMO_SAMPLE } from '../data/sampleStatistics';
import { CricketChaseInput, CricketProjectionInput } from '../types/sports';
import {
  calculateCricketChase,
  calculateCricketProjection,
} from '../utils/cricket';

export const CricketAnalytics: React.FC = () => {
  const { theme } = useTheme();
  const [mode, setMode] = useState<'chase' | 'projection'>('chase');

  const [chaseInput, setChaseInput] = useState<CricketChaseInput>(CRICKET_DEMO_SAMPLE);
  const [projInput, setProjInput] = useState<CricketProjectionInput>({
    currentScore: 112,
    oversCompleted: '13.2',
    currentRunRate: 8.4,
    remainingOvers: 6.4,
    optionalTarget: 175,
  });

  const chaseResult = useMemo(() => calculateCricketChase(chaseInput), [chaseInput]);
  const projResult = useMemo(() => calculateCricketProjection(projInput), [projInput]);

  // Gauge geometry
  const battingPct = chaseResult.isValid ? chaseResult.battingWinProb * 100 : 0;
  const gaugeAngle = (battingPct / 100) * 180;
  const rad = ((180 - gaugeAngle) * Math.PI) / 180;
  const needleX = 110 + 76 * Math.cos(rad);
  const needleY = 105 - 76 * Math.sin(rad);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-theme-text">
            Cricket Match Win Probability Analyzer
          </h2>
          <p className="text-sm text-theme-muted mt-1">
            Illustrative statistical estimate, not an official live prediction.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex rounded-xl p-1 border border-theme-border bg-theme-card">
          <button
            type="button"
            onClick={() => setMode('chase')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              mode === 'chase' ? 'text-white' : 'text-theme-muted hover:text-theme-text'
            }`}
            style={
              mode === 'chase' ? { backgroundColor: 'var(--accent-primary)' } : undefined
            }
          >
            Mode A: T20 Run Chase
          </button>
          <button
            type="button"
            onClick={() => setMode('projection')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              mode === 'projection'
                ? 'text-white'
                : 'text-theme-muted hover:text-theme-text'
            }`}
            style={
              mode === 'projection'
                ? { backgroundColor: 'var(--accent-primary)' }
                : undefined
            }
          >
            Mode B: Score Projection
          </button>
        </div>
      </div>

      {mode === 'chase' ? (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Chase Inputs */}
            <div className="xl:col-span-5 sportiq-card p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-theme-border pb-3">
                <h3 className="font-semibold text-base text-theme-text flex items-center gap-2">
                  <Flame className="w-4 h-4" style={{ color: 'var(--color-success)' }} />
                  T20 Run Chase Parameters
                </h3>
                <button
                  type="button"
                  onClick={() => setChaseInput(CRICKET_DEMO_SAMPLE)}
                  className="text-xs text-theme-muted hover:text-theme-text inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              {!chaseResult.isValid && chaseResult.error && (
                <div
                  className="p-3 rounded-lg text-xs font-medium border flex items-start gap-2"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--color-danger) 12%, transparent)',
                    borderColor: 'var(--color-danger)',
                    color: 'var(--color-danger)',
                  }}
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{chaseResult.error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
                  <span>Batting Team</span>
                  <input
                    type="text"
                    value={chaseInput.battingTeam}
                    onChange={(e) =>
                      setChaseInput({ ...chaseInput, battingTeam: e.target.value })
                    }
                    className="sportiq-input w-full"
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
                  <span>Bowling Team</span>
                  <input
                    type="text"
                    value={chaseInput.bowlingTeam}
                    onChange={(e) =>
                      setChaseInput({ ...chaseInput, bowlingTeam: e.target.value })
                    }
                    className="sportiq-input w-full"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
                  <span>Target Score</span>
                  <input
                    type="number"
                    min={1}
                    max={400}
                    value={chaseInput.targetScore}
                    onChange={(e) =>
                      setChaseInput({
                        ...chaseInput,
                        targetScore: Number(e.target.value),
                      })
                    }
                    className="sportiq-input w-full tabular-nums"
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
                  <span>Current Score</span>
                  <input
                    type="number"
                    min={0}
                    max={450}
                    value={chaseInput.currentScore}
                    onChange={(e) =>
                      setChaseInput({
                        ...chaseInput,
                        currentScore: Number(e.target.value),
                      })
                    }
                    className="sportiq-input w-full tabular-nums"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
                  <span>Overs Completed (e.g. 12.3)</span>
                  <input
                    type="text"
                    value={chaseInput.oversCompleted}
                    onChange={(e) =>
                      setChaseInput({ ...chaseInput, oversCompleted: e.target.value })
                    }
                    className="sportiq-input w-full tabular-nums"
                    placeholder="15.0"
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
                  <span>Total Overs</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={chaseInput.totalOvers}
                    onChange={(e) =>
                      setChaseInput({
                        ...chaseInput,
                        totalOvers: Number(e.target.value),
                      })
                    }
                    className="sportiq-input w-full tabular-nums"
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
                  <span>Wickets Lost (0–10)</span>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={chaseInput.wicketsLost}
                    onChange={(e) =>
                      setChaseInput({
                        ...chaseInput,
                        wicketsLost: Number(e.target.value),
                      })
                    }
                    className="sportiq-input w-full tabular-nums"
                  />
                </label>
              </div>

              <div className="p-3 rounded-xl bg-theme-elevated border border-theme-border text-xs text-theme-muted">
                <strong>Cricket Overs Notation:</strong> <code className="text-theme-text">12.3</code>{' '}
                means <strong>12 overs + 3 balls</strong> (75 balls). Decimal values{' '}
                <code className="text-theme-text">.6</code> or higher are rejected.
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                <div className="p-3 rounded-xl bg-theme-elevated border border-theme-border">
                  <span className="text-[11px] text-theme-muted block">Runs Remaining</span>
                  <span className="text-lg font-bold tabular-nums text-theme-text">
                    {chaseResult.runsRemaining}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-theme-elevated border border-theme-border">
                  <span className="text-[11px] text-theme-muted block">Balls Remaining</span>
                  <span className="text-lg font-bold tabular-nums text-theme-text">
                    {chaseResult.ballsRemaining}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-theme-elevated border border-theme-border">
                  <span className="text-[11px] text-theme-muted block">Wickets Left</span>
                  <span className="text-lg font-bold tabular-nums text-theme-text">
                    {chaseResult.wicketsRemaining}
                  </span>
                </div>
              </div>
            </div>

            {/* Chase Results & Gauge */}
            <div className="xl:col-span-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ProbabilityCard
                  label={`${chaseInput.battingTeam} Win Probability`}
                  probability={chaseResult.battingWinProb * 100}
                  subtitle="Batting / Chasing side"
                  tone="success"
                  highlight={chaseResult.battingWinProb >= chaseResult.bowlingWinProb}
                />
                <ProbabilityCard
                  label={`${chaseInput.bowlingTeam} Win Probability`}
                  probability={chaseResult.bowlingWinProb * 100}
                  subtitle="Bowling / Defending side"
                  tone="danger"
                  highlight={chaseResult.bowlingWinProb > chaseResult.battingWinProb}
                />
              </div>

              {/* Gauge + Run Rates */}
              <div className="sportiq-card p-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5 flex flex-col items-center">
                  <svg viewBox="0 0 220 125" className="w-56 h-32">
                    <path
                      d="M 24 105 A 86 86 0 0 1 196 105"
                      fill="none"
                      stroke={theme.colors.border}
                      strokeWidth="16"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 24 105 A 86 86 0 0 1 196 105"
                      fill="none"
                      stroke={theme.colors.success}
                      strokeWidth="16"
                      strokeLinecap="round"
                      strokeDasharray={`${(battingPct / 100) * 270.2} 270.2`}
                    />
                    <line
                      x1="110"
                      y1="105"
                      x2={needleX}
                      y2={needleY}
                      stroke={theme.colors.textPrimary}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="110" cy="105" r="6" fill={theme.colors.primary} />
                    <text
                      x="110"
                      y="82"
                      textAnchor="middle"
                      fill={theme.colors.textPrimary}
                      fontSize="18"
                      fontWeight="700"
                    >
                      {battingPct.toFixed(1)}%
                    </text>
                  </svg>
                  <span className="text-xs font-medium text-theme-muted">
                    Win Probability Gauge ({chaseInput.battingTeam})
                  </span>
                </div>

                <div className="md:col-span-7 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-theme-elevated border border-theme-border">
                      <span className="text-xs text-theme-muted block">Current Run Rate</span>
                      <span className="text-xl font-bold tabular-nums text-theme-text">
                        {chaseResult.currentRunRate.toFixed(2)} RPO
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-theme-elevated border border-theme-border">
                      <span className="text-xs text-theme-muted block">Required Run Rate</span>
                      <span
                        className="text-xl font-bold tabular-nums"
                        style={{ color: 'var(--color-warning)' }}
                      >
                        {Number.isFinite(chaseResult.requiredRunRate)
                          ? `${chaseResult.requiredRunRate.toFixed(2)} RPO`
                          : '∞'}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-theme-elevated border border-theme-border text-xs sm:text-sm text-theme-text">
                    <span className="font-semibold">Match Situation Summary: </span>
                    <span className="text-theme-muted">{chaseResult.statusSummary}</span>
                  </div>

                  <ProbabilityBar
                    label={`${chaseInput.battingTeam} vs ${chaseInput.bowlingTeam}`}
                    percentage={chaseResult.battingWinProb * 100}
                    tone="success"
                    rightText={`${(chaseResult.battingWinProb * 100).toFixed(1)}% / ${(
                      chaseResult.bowlingWinProb * 100
                    ).toFixed(1)}%`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Probability Progression Chart */}
          <ChartCard
            title="Probability Progression Chart"
            subtitle="Estimated over-by-over win probability evolution under current chase pace"
            action={
              <span className="text-xs px-2.5 py-1 rounded-full bg-theme-elevated border border-theme-border text-theme-muted">
                Illustrative Statistical Estimate
              </span>
            }
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chaseResult.progressionData}
                  margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.colors.border} />
                  <XAxis
                    dataKey="overLabel"
                    tick={{ fill: theme.colors.textSecondary, fontSize: 11 }}
                    axisLine={{ stroke: theme.colors.border }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fill: theme.colors.textSecondary, fontSize: 11 }}
                    axisLine={{ stroke: theme.colors.border }}
                  />
                  <Tooltip content={<GraphTooltip valueSuffix="%" />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="battingProb"
                    name={`${chaseInput.battingTeam} Win %`}
                    stroke={theme.colors.success}
                    fill={theme.colors.success}
                    fillOpacity={0.2}
                    strokeWidth={2.5}
                  />
                  <Area
                    type="monotone"
                    dataKey="bowlingProb"
                    name={`${chaseInput.bowlingTeam} Win %`}
                    stroke={theme.colors.danger}
                    fill={theme.colors.danger}
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </>
      ) : (
        /* MODE B: SCORE PROJECTION */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5 sportiq-card p-5 space-y-4">
            <h3 className="font-semibold text-base text-theme-text flex items-center gap-2 border-b border-theme-border pb-3">
              <Calculator className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              Score Projection Inputs
            </h3>

            {!projResult.isValid && projResult.error && (
              <div
                className="p-3 rounded-lg text-xs font-medium border"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--color-danger) 12%, transparent)',
                  borderColor: 'var(--color-danger)',
                  color: 'var(--color-danger)',
                }}
              >
                {projResult.error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
                <span>Current Score</span>
                <input
                  type="number"
                  min={0}
                  value={projInput.currentScore}
                  onChange={(e) =>
                    setProjInput({ ...projInput, currentScore: Number(e.target.value) })
                  }
                  className="sportiq-input w-full tabular-nums"
                />
              </label>

              <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
                <span>Overs Completed (e.g. 13.2)</span>
                <input
                  type="text"
                  value={projInput.oversCompleted}
                  onChange={(e) =>
                    setProjInput({ ...projInput, oversCompleted: e.target.value })
                  }
                  className="sportiq-input w-full tabular-nums"
                />
              </label>

              <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
                <span>Current Run Rate</span>
                <input
                  type="number"
                  min={0}
                  max={36}
                  step={0.1}
                  value={projInput.currentRunRate}
                  onChange={(e) =>
                    setProjInput({ ...projInput, currentRunRate: Number(e.target.value) })
                  }
                  className="sportiq-input w-full tabular-nums"
                />
              </label>

              <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
                <span>Remaining Overs</span>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step={0.5}
                  value={projInput.remainingOvers}
                  onChange={(e) =>
                    setProjInput({ ...projInput, remainingOvers: Number(e.target.value) })
                  }
                  className="sportiq-input w-full tabular-nums"
                />
              </label>
            </div>

            <label className="space-y-1.5 text-xs font-medium text-theme-muted block">
              <span>Optional Target Score</span>
              <input
                type="number"
                min={0}
                value={projInput.optionalTarget ?? ''}
                onChange={(e) =>
                  setProjInput({
                    ...projInput,
                    optionalTarget: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                placeholder="Leave blank if 1st innings"
                className="sportiq-input w-full tabular-nums"
              />
            </label>

            <div className="p-3.5 rounded-xl bg-theme-elevated border border-theme-border font-mono text-xs text-theme-text">
              Projected Final Score = Current Score + (Current Run Rate × Remaining Overs)
            </div>
          </div>

          <div className="xl:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sportiq-card p-4">
                <p className="text-xs text-theme-muted uppercase">Projected Score</p>
                <p
                  className="text-3xl font-bold tabular-nums mt-1"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {projResult.projectedScore}
                </p>
                <p className="text-xs text-theme-muted mt-1">At current run rate</p>
              </div>

              <div className="sportiq-card p-4">
                <p className="text-xs text-theme-muted uppercase">Current Run Rate</p>
                <p className="text-3xl font-bold tabular-nums text-theme-text mt-1">
                  {projResult.currentRunRate.toFixed(2)}
                </p>
                <p className="text-xs text-theme-muted mt-1">Runs per over</p>
              </div>

              <div className="sportiq-card p-4">
                <p className="text-xs text-theme-muted uppercase">Required Run Rate</p>
                <p
                  className="text-3xl font-bold tabular-nums mt-1"
                  style={{ color: 'var(--color-warning)' }}
                >
                  {projResult.requiredRunRate !== null
                    ? projResult.requiredRunRate.toFixed(2)
                    : 'N/A'}
                </p>
                <p className="text-xs text-theme-muted mt-1">
                  {projResult.requiredRunRate !== null
                    ? 'To reach optional target'
                    : 'No target entered'}
                </p>
              </div>
            </div>

            <ChartCard
              title="Score Projection Chart"
              subtitle="Current pace vs optimistic (+2.0 RPO) and conservative (-1.5 RPO) bands"
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={projResult.chartData}
                    margin={{ top: 10, right: 16, left: -8, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.colors.border} />
                    <XAxis
                      dataKey="over"
                      tick={{ fill: theme.colors.textSecondary, fontSize: 11 }}
                    />
                    <YAxis tick={{ fill: theme.colors.textSecondary, fontSize: 11 }} />
                    <Tooltip content={<GraphTooltip valueSuffix=" runs" />} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey="optimistic"
                      name="Optimistic (+2 RPO)"
                      stroke={theme.colors.success}
                      strokeDasharray="5 5"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="projected"
                      name="Projected Score"
                      stroke={theme.colors.primary}
                      strokeWidth={3}
                    />
                    <Line
                      type="monotone"
                      dataKey="conservative"
                      name="Conservative (-1.5 RPO)"
                      stroke={theme.colors.warning}
                      strokeDasharray="5 5"
                      strokeWidth={2}
                      dot={false}
                    />
                    {projInput.optionalTarget && projInput.optionalTarget > 0 && (
                      <ReferenceLine
                        y={projInput.optionalTarget}
                        stroke={theme.colors.danger}
                        strokeDasharray="4 4"
                        label={{
                          value: `Target: ${projInput.optionalTarget}`,
                          fill: theme.colors.danger,
                          fontSize: 11,
                        }}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>
        </div>
      )}

      {/* Model Explanation */}
      <div className="sportiq-card p-5 space-y-2">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          <h3 className="font-semibold text-base text-theme-text">
            Logistic Win Probability Model
          </h3>
        </div>
        <p className="text-sm text-theme-muted leading-relaxed">
          The T20 run chase win probability uses the logistic function{' '}
          <code className="px-1.5 py-0.5 rounded bg-theme-elevated text-theme-text font-mono text-xs">
            P = 1 / (1 + e^(-z))
          </code>
          , where <code className="font-mono text-xs text-theme-text">z = {chaseResult.zScore.toFixed(2)}</code>{' '}
          combines normalized required run rate pressure, current run rate momentum, wickets in
          hand, and remaining ball resources. This is an illustrative statistical estimate, not an
          official live prediction.
        </p>
      </div>
    </div>
  );
};
