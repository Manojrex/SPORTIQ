import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, FlaskConical, Lock, RotateCcw, Sparkles } from 'lucide-react';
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
import { useTheme } from '../context/ThemeContext';
import { SportType } from '../types/sports';
import { calculateBasketballProbabilities } from '../utils/basketball';
import { computeCricketLogisticProb } from '../utils/cricket';
import { calculateFootballProbabilities } from '../utils/football';

interface LabState {
  sport: SportType;
  teamAStrength: number;
  teamBStrength: number;
  teamAForm: number;
  teamBForm: number;
  teamBDefenseBoost: number; // 0 for normal, +2 for "What if Team B improves defense"
  homeAdvantage: boolean;
}

const DEFAULT_LAB_STATE: LabState = {
  sport: 'Football',
  teamAStrength: 78,
  teamBStrength: 68,
  teamAForm: 7,
  teamBForm: 6,
  teamBDefenseBoost: 0,
  homeAdvantage: true,
};

function evaluateLab(state: LabState): {
  teamAProb: number;
  teamBProb: number;
  drawProb: number | null;
  expectedScoreText: string;
} {
  if (state.sport === 'Football') {
    const res = calculateFootballProbabilities({
      homeTeam: 'Team A',
      awayTeam: 'Team B',
      homeStrength: state.teamAStrength,
      awayStrength: state.teamBStrength,
      homeForm: state.teamAForm,
      awayForm: state.teamBForm,
      homeAvgGoals: 1.7,
      awayAvgGoals: 1.5,
      homeDefense: Math.max(1, Math.min(10, Math.round(state.teamAStrength / 12))),
      awayDefense: Math.max(
        1,
        Math.min(10, Math.round(state.teamBStrength / 12) + state.teamBDefenseBoost)
      ),
      homeAdvantage: state.homeAdvantage,
    });
    return {
      teamAProb: res.homeWinProb * 100,
      teamBProb: res.awayWinProb * 100,
      drawProb: res.drawProb * 100,
      expectedScoreText: `${res.homeExpectedGoals.toFixed(2)} – ${res.awayExpectedGoals.toFixed(2)} goals`,
    };
  }

  if (state.sport === 'Cricket') {
    const runsRem = Math.max(
      12,
      Math.round(58 - (state.teamAStrength - state.teamBStrength) * 0.4 + state.teamBDefenseBoost * 5)
    );
    const crr = 7.4 + (state.teamAForm - 5) * 0.25 + (state.homeAdvantage ? 0.35 : 0);
    const wicketsRem = Math.max(2, Math.min(9, Math.round(6 - (state.teamBForm - 5) * 0.2)));
    const res = computeCricketLogisticProb({
      runsRemaining: runsRem,
      ballsRemaining: 36,
      wicketsRemaining: wicketsRem,
      currentRunRate: crr,
      totalOvers: 20,
    });
    return {
      teamAProb: res.battingWinProb * 100,
      teamBProb: res.bowlingWinProb * 100,
      drawProb: null,
      expectedScoreText: `Chase ${runsRem} off 36 balls (${res.requiredRunRate.toFixed(1)} RPO)`,
    };
  }

  const bball = calculateBasketballProbabilities({
    homeTeam: 'Team A',
    awayTeam: 'Team B',
    homeAvgPoints: 102 + (state.teamAStrength - 50) * 0.28,
    awayAvgPoints: 102 + (state.teamBStrength - 50) * 0.28,
    homeDefenseRating: 112 - (state.teamAStrength - 50) * 0.2,
    awayDefenseRating: 112 - (state.teamBStrength - 50) * 0.2 - state.teamBDefenseBoost * 2.5,
    homeForm: state.teamAForm,
    awayForm: state.teamBForm,
    homeAdvantage: state.homeAdvantage,
  });

  return {
    teamAProb: bball.homeWinProb * 100,
    teamBProb: bball.awayWinProb * 100,
    drawProb: null,
    expectedScoreText: `${bball.expectedHomeScore} – ${bball.expectedAwayScore} pts`,
  };
}

export const MatchPredictionLab: React.FC = () => {
  const { theme } = useTheme();
  const [baseline, setBaseline] = useState<LabState>(DEFAULT_LAB_STATE);
  const [current, setCurrent] = useState<LabState>({
    ...DEFAULT_LAB_STATE,
    teamAStrength: 86,
  });

  const beforeEval = useMemo(() => evaluateLab(baseline), [baseline]);
  const afterEval = useMemo(() => evaluateLab(current), [current]);

  const deltaA = afterEval.teamAProb - beforeEval.teamAProb;
  const deltaB = afterEval.teamBProb - beforeEval.teamBProb;
  const deltaDraw =
    beforeEval.drawProb !== null && afterEval.drawProb !== null
      ? afterEval.drawProb - beforeEval.drawProb
      : null;

  const comparisonChartData = [
    {
      outcome: 'Team A Win',
      Before: Number(beforeEval.teamAProb.toFixed(1)),
      After: Number(afterEval.teamAProb.toFixed(1)),
    },
    ...(beforeEval.drawProb !== null && afterEval.drawProb !== null
      ? [
          {
            outcome: 'Draw',
            Before: Number(beforeEval.drawProb.toFixed(1)),
            After: Number(afterEval.drawProb.toFixed(1)),
          },
        ]
      : []),
    {
      outcome: 'Team B Win',
      Before: Number(beforeEval.teamBProb.toFixed(1)),
      After: Number(afterEval.teamBProb.toFixed(1)),
    },
  ];

  const handleSportChange = (sport: SportType) => {
    setBaseline((prev) => ({ ...prev, sport }));
    setCurrent((prev) => ({ ...prev, sport }));
  };

  const formatDelta = (d: number) => `${d >= 0 ? '+' : ''}${d.toFixed(1)} pp`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-theme-text">Match Prediction Lab</h2>
          <p className="text-sm text-theme-muted mt-1">
            Adjust team strength, recent form, and venue advantage to observe real-time probability
            shifts.
          </p>
        </div>

        {/* Sport Selector */}
        <div className="inline-flex rounded-xl p-1 border border-theme-border bg-theme-card">
          {(['Football', 'Cricket', 'Basketball'] as SportType[]).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => handleSportChange(sp)}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                current.sport === sp
                  ? 'text-white'
                  : 'text-theme-muted hover:text-theme-text'
              }`}
              style={
                current.sport === sp
                  ? { backgroundColor: 'var(--accent-primary)' }
                  : undefined
              }
            >
              {sp}
            </button>
          ))}
        </div>
      </div>

      {/* What If? Analysis Quick Presets */}
      <div className="sportiq-card p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-theme-text">
          <Sparkles className="w-4 h-4" style={{ color: 'var(--color-warning)' }} />
          <span>&ldquo;What If?&rdquo; Sensitivity Scenarios</span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() =>
              setCurrent({
                ...baseline,
                teamAStrength: Math.min(100, baseline.teamAStrength + 15),
              })
            }
            className="sportiq-btn-secondary px-3 py-2 text-xs"
          >
            What if Team A becomes stronger? (+15)
          </button>
          <button
            type="button"
            onClick={() =>
              setCurrent({
                ...baseline,
                teamBStrength: Math.min(100, baseline.teamBStrength + 10),
                teamBDefenseBoost: 3,
              })
            }
            className="sportiq-btn-secondary px-3 py-2 text-xs"
          >
            What if Team B improves its defense?
          </button>
          <button
            type="button"
            onClick={() => setCurrent({ ...baseline, homeAdvantage: false })}
            className="sportiq-btn-secondary px-3 py-2 text-xs"
          >
            What if home advantage is removed?
          </button>
          <button
            type="button"
            onClick={() =>
              setCurrent({
                ...baseline,
                teamAForm: 3,
                teamBForm: 9,
              })
            }
            className="sportiq-btn-secondary px-3 py-2 text-xs"
          >
            What if recent form reverses?
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="xl:col-span-5 sportiq-card p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-theme-border pb-3">
            <h3 className="font-semibold text-base text-theme-text flex items-center gap-2">
              <FlaskConical className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              After-Adjustment Controls
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBaseline({ ...current })}
                className="text-xs px-2.5 py-1 rounded-lg bg-theme-elevated border border-theme-border text-theme-text hover:border-theme-primary inline-flex items-center gap-1"
                title="Lock current settings as the Before baseline"
              >
                <Lock className="w-3 h-3" />
                Set Baseline
              </button>
              <button
                type="button"
                onClick={() => {
                  setBaseline(DEFAULT_LAB_STATE);
                  setCurrent({ ...DEFAULT_LAB_STATE, teamAStrength: 86 });
                }}
                className="text-xs text-theme-muted hover:text-theme-text inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-theme-muted font-medium">Team A Strength</span>
                <span className="font-bold tabular-nums text-theme-text">
                  {current.teamAStrength}/100 (Baseline: {baseline.teamAStrength})
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={current.teamAStrength}
                onChange={(e) =>
                  setCurrent({ ...current, teamAStrength: Number(e.target.value) })
                }
                className="sportiq-slider w-full"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-theme-muted font-medium">Team B Strength</span>
                <span className="font-bold tabular-nums text-theme-text">
                  {current.teamBStrength}/100 (Baseline: {baseline.teamBStrength})
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={current.teamBStrength}
                onChange={(e) =>
                  setCurrent({ ...current, teamBStrength: Number(e.target.value) })
                }
                className="sportiq-slider w-full"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-theme-muted font-medium">Team A Form</span>
                  <span className="font-bold tabular-nums text-theme-text">
                    {current.teamAForm}/10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={current.teamAForm}
                  onChange={(e) =>
                    setCurrent({ ...current, teamAForm: Number(e.target.value) })
                  }
                  className="sportiq-slider w-full"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-theme-muted font-medium">Team B Form</span>
                  <span className="font-bold tabular-nums text-theme-text">
                    {current.teamBForm}/10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={current.teamBForm}
                  onChange={(e) =>
                    setCurrent({ ...current, teamBForm: Number(e.target.value) })
                  }
                  className="sportiq-slider w-full"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl border border-theme-border bg-theme-elevated">
              <div>
                <p className="text-sm font-medium text-theme-text">Home Advantage (Team A)</p>
                <p className="text-xs text-theme-muted">
                  Toggle venue advantage on/off
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={current.homeAdvantage}
                aria-label="Toggle home advantage for Team A"
                onClick={() =>
                  setCurrent({ ...current, homeAdvantage: !current.homeAdvantage })
                }
                className="w-12 h-6 rounded-full transition-colors p-0.5 flex items-center"
                style={{
                  backgroundColor: current.homeAdvantage
                    ? 'var(--accent-primary)'
                    : 'var(--border-color)',
                  justifyContent: current.homeAdvantage ? 'flex-end' : 'flex-start',
                }}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow" />
              </button>
            </div>
          </div>

          {/* Probability Difference Summary */}
          <div className="p-4 rounded-xl bg-theme-elevated border border-theme-border space-y-2">
            <div className="flex items-center justify-between text-xs text-theme-muted">
              <span>Team A Probability Shift</span>
              <span
                className="font-bold tabular-nums"
                style={{
                  color: deltaA >= 0 ? 'var(--color-success)' : 'var(--color-danger)',
                }}
              >
                {formatDelta(deltaA)}
              </span>
            </div>
            {deltaDraw !== null && (
              <div className="flex items-center justify-between text-xs text-theme-muted">
                <span>Draw Probability Shift</span>
                <span className="font-bold tabular-nums text-theme-text">
                  {formatDelta(deltaDraw)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-xs text-theme-muted">
              <span>Team B Probability Shift</span>
              <span
                className="font-bold tabular-nums"
                style={{
                  color: deltaB >= 0 ? 'var(--color-success)' : 'var(--color-danger)',
                }}
              >
                {formatDelta(deltaB)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs pt-2 border-t border-theme-border">
              <span className="text-theme-muted">Team A – Team B Gap (After)</span>
              <span className="font-bold tabular-nums text-theme-text">
                {(afterEval.teamAProb - afterEval.teamBProb).toFixed(1)} pp
              </span>
            </div>
          </div>
        </div>

        {/* Before vs After Comparison Panel */}
        <div className="xl:col-span-7 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="sportiq-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-theme-text">Before Adjustment</h3>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-theme-elevated border border-theme-border text-theme-muted">
                  Baseline
                </span>
              </div>
              <ProbabilityBar
                label="Team A Win"
                percentage={beforeEval.teamAProb}
                tone="primary"
              />
              {beforeEval.drawProb !== null && (
                <ProbabilityBar
                  label="Draw"
                  percentage={beforeEval.drawProb}
                  tone="warning"
                />
              )}
              <ProbabilityBar
                label="Team B Win"
                percentage={beforeEval.teamBProb}
                tone="danger"
              />
              <p className="text-xs text-theme-muted pt-1 border-t border-theme-border">
                Expected Output: <strong className="text-theme-text">{beforeEval.expectedScoreText}</strong>
              </p>
            </div>

            <div
              className="sportiq-card p-5 space-y-4 border-2"
              style={{ borderColor: 'var(--accent-primary)' }}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-base text-theme-text flex items-center gap-1.5">
                  <ArrowRightLeft className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  After Adjustment
                </h3>
                <span
                  className="text-[11px] px-2 py-0.5 rounded-full font-semibold"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--accent-primary) 16%, transparent)',
                    color: 'var(--accent-secondary)',
                  }}
                >
                  Live Model
                </span>
              </div>
              <ProbabilityBar
                label="Team A Win"
                percentage={afterEval.teamAProb}
                tone="primary"
                rightText={`${afterEval.teamAProb.toFixed(1)}% (${formatDelta(deltaA)})`}
              />
              {afterEval.drawProb !== null && deltaDraw !== null && (
                <ProbabilityBar
                  label="Draw"
                  percentage={afterEval.drawProb}
                  tone="warning"
                  rightText={`${afterEval.drawProb.toFixed(1)}% (${formatDelta(deltaDraw)})`}
                />
              )}
              <ProbabilityBar
                label="Team B Win"
                percentage={afterEval.teamBProb}
                tone="danger"
                rightText={`${afterEval.teamBProb.toFixed(1)}% (${formatDelta(deltaB)})`}
              />
              <p className="text-xs text-theme-muted pt-1 border-t border-theme-border">
                Expected Output: <strong className="text-theme-text">{afterEval.expectedScoreText}</strong>
              </p>
            </div>
          </div>

          <ChartCard
            title="Before vs After Probability Comparison"
            subtitle="Visualizing sensitivity to team strength, form, and home advantage"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={comparisonChartData}
                  margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme.colors.border}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="outcome"
                    tick={{ fill: theme.colors.textSecondary, fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fill: theme.colors.textSecondary, fontSize: 12 }}
                  />
                  <Tooltip content={<GraphTooltip valueSuffix="%" />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="Before"
                    fill={theme.colors.textSecondary}
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="After"
                    fill={theme.colors.primary}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  );
};
