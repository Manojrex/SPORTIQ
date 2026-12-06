import React, { useMemo } from 'react';
import { CheckCircle2, Info, Scale, XCircle } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard } from '../components/ChartCard';
import { ColumnDef, DataTable } from '../components/DataTable';
import { GraphTooltip } from '../components/GraphTooltip';
import { useTheme } from '../context/ThemeContext';
import { SAMPLE_REALITY_MATCHES } from '../data/sampleMatches';
import { evaluatePredictionsVsReality, MatchEvaluationRow } from '../utils/brierScore';

export const ProbabilityVsReality: React.FC = () => {
  const { theme } = useTheme();
  const summary = useMemo(
    () => evaluatePredictionsVsReality(SAMPLE_REALITY_MATCHES),
    []
  );

  const columns: ColumnDef<MatchEvaluationRow>[] = [
    {
      key: 'matchName',
      header: 'Match Name',
      render: (r) => (
        <div>
          <div className="font-semibold text-theme-text">{r.matchName}</div>
          <div className="text-[11px] text-theme-muted">Score: {r.actualScore}</div>
        </div>
      ),
    },
    {
      key: 'predHome',
      header: 'Pred. Home',
      align: 'right',
      render: (r) => <span className="tabular-nums">{(r.predictedHome * 100).toFixed(0)}%</span>,
    },
    {
      key: 'predDraw',
      header: 'Pred. Draw',
      align: 'right',
      render: (r) => <span className="tabular-nums">{(r.predictedDraw * 100).toFixed(0)}%</span>,
    },
    {
      key: 'predAway',
      header: 'Pred. Away',
      align: 'right',
      render: (r) => <span className="tabular-nums">{(r.predictedAway * 100).toFixed(0)}%</span>,
    },
    {
      key: 'actualResult',
      header: 'Actual Result',
      render: (r) => (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-theme-elevated border border-theme-border text-theme-text">
          {r.actualResult}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Top Pick',
      align: 'center',
      render: (r) =>
        r.isCorrect ? (
          <span
            className="inline-flex items-center gap-1 text-xs font-semibold"
            style={{ color: 'var(--color-success)' }}
          >
            <CheckCircle2 className="w-4 h-4" />
            Correct
          </span>
        ) : (
          <span
            className="inline-flex items-center gap-1 text-xs font-semibold"
            style={{ color: 'var(--color-danger)' }}
          >
            <XCircle className="w-4 h-4" />
            Missed
          </span>
        ),
    },
    {
      key: 'brier',
      header: 'Brier Score',
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs font-semibold tabular-nums text-theme-text">
          {r.brierScore.toFixed(3)}
        </span>
      ),
    },
  ];

  const brierChartData = summary.rows.map((r, i) => ({
    match: `M${i + 1}`,
    brierScore: Number(r.brierScore.toFixed(3)),
    maxProbPct: Number((r.maxPredictedProb * 100).toFixed(1)),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-theme-text">
            Predicted Probability vs Actual Result
          </h2>
          <p className="text-sm text-theme-muted mt-1">
            Evaluating probabilistic calibration and multiclass Brier Score across 10 sample
            football matches.
          </p>
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-theme-elevated border border-theme-border text-theme-muted">
          Sample Dataset (10 Matches)
        </span>
      </div>

      {/* Accuracy & Brier Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="sportiq-card p-5">
          <p className="text-xs text-theme-muted uppercase">Prediction Accuracy</p>
          <p
            className="text-3xl font-bold tabular-nums mt-1"
            style={{ color: 'var(--color-success)' }}
          >
            {summary.accuracyPct.toFixed(1)}%
          </p>
          <p className="text-xs text-theme-muted mt-1">Highest-probability pick accuracy</p>
        </div>

        <div className="sportiq-card p-5">
          <p className="text-xs text-theme-muted uppercase">Correct Prediction Count</p>
          <p className="text-3xl font-bold tabular-nums text-theme-text mt-1">
            {summary.correctPredictions} / {summary.totalMatches}
          </p>
          <p className="text-xs text-theme-muted mt-1">Sample dataset matches</p>
        </div>

        <div className="sportiq-card p-5">
          <p className="text-xs text-theme-muted uppercase">Average Predicted Probability</p>
          <p
            className="text-3xl font-bold tabular-nums mt-1"
            style={{ color: 'var(--accent-primary)' }}
          >
            {summary.avgPredictedProbPct.toFixed(1)}%
          </p>
          <p className="text-xs text-theme-muted mt-1">Mean top-outcome confidence</p>
        </div>

        <div className="sportiq-card p-5">
          <p className="text-xs text-theme-muted uppercase">Multiclass Brier Score</p>
          <p
            className="text-3xl font-bold tabular-nums mt-1"
            style={{ color: 'var(--color-warning)' }}
          >
            {summary.overallBrierScore.toFixed(3)}
          </p>
          <p className="text-xs text-theme-muted mt-1">Lower is better (0.000 = perfect)</p>
        </div>
      </div>

      {/* Explanation Banner */}
      <div className="sportiq-card p-5 space-y-2">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          <h3 className="font-semibold text-base text-theme-text">
            Why Calibration & Brier Score Matter
          </h3>
        </div>
        <p className="text-sm text-theme-muted leading-relaxed">
          Prediction accuracy alone does not measure the quality of probability estimates.
          Calibration evaluates whether events assigned a certain probability occur at
          approximately that frequency over many comparable cases.
        </p>
        <div className="p-3 rounded-xl bg-theme-elevated border border-theme-border font-mono text-xs text-theme-text">
          Multiclass Brier Score = (1 / N) × Σ [ (p_Home - o_Home)² + (p_Draw - o_Draw)² + (p_Away - o_Away)² ]
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Probability Calibration Chart"
          subtitle="Average predicted probability bin vs actual observed outcome frequency"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={summary.calibrationBins}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.colors.border} />
                <XAxis
                  dataKey="rangeLabel"
                  tick={{ fill: theme.colors.textSecondary, fontSize: 11 }}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: theme.colors.textSecondary, fontSize: 11 }}
                />
                <Tooltip content={<GraphTooltip valueSuffix="%" />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="avgPredictedPct"
                  name="Perfect Calibration (Avg Predicted %)"
                  stroke={theme.colors.textSecondary}
                  strokeDasharray="5 5"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="actualFrequencyPct"
                  name="Observed Frequency %"
                  stroke={theme.colors.primary}
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Per-Match Brier Score"
          subtitle="Squared probability error for each of the 10 sample matches"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brierChartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={theme.colors.border}
                  vertical={false}
                />
                <XAxis
                  dataKey="match"
                  tick={{ fill: theme.colors.textSecondary, fontSize: 11 }}
                />
                <YAxis tick={{ fill: theme.colors.textSecondary, fontSize: 11 }} />
                <Tooltip content={<GraphTooltip />} />
                <Bar
                  dataKey="brierScore"
                  name="Brier Score"
                  fill={theme.colors.warning}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Comparison Table */}
      <ChartCard
        title="Prediction Comparison Table"
        subtitle="Predicted 3-way probabilities vs actual sample match outcome indicators"
        action={
          <span className="inline-flex items-center gap-1 text-xs text-theme-muted">
            <Info className="w-3.5 h-3.5" />
            Sample Data
          </span>
        }
      >
        <DataTable columns={columns} data={summary.rows} rowKey={(r) => r.id} />
      </ChartCard>
    </div>
  );
};
