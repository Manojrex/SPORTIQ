import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart2,
  Box,
  CircleDot,
  Flame,
  FlaskConical,
  Layers,
  Presentation,
  Scale,
  TrendingUp,
} from 'lucide-react';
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
import { ColumnDef, DataTable } from '../components/DataTable';
import { GraphTooltip } from '../components/GraphTooltip';
import { MatchCard } from '../components/MatchCard';
import { ProbabilityCard } from '../components/ProbabilityCard';
import { StatCard } from '../components/StatCard';
import { useTheme } from '../context/ThemeContext';
import {
  FEATURED_MATCH_SAMPLE,
  OVERVIEW_PROBABILITY_DISTRIBUTION,
  OVERVIEW_STAT_CARDS,
  RECENT_ANALYSIS_RECORDS,
} from '../data/sampleStatistics';
import { SampleAnalysisRecord } from '../types/sports';

export const Overview: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();

  const statIcons = [Activity, TrendingUp, Award, Layers];
  const statAccents: Array<'primary' | 'success' | 'warning' | 'secondary'> = [
    'primary',
    'success',
    'warning',
    'secondary',
  ];

  const barColors = [
    theme.colors.primary,
    theme.colors.warning,
    theme.colors.danger,
  ];

  const columns: ColumnDef<SampleAnalysisRecord>[] = [
    {
      key: 'match',
      header: 'Match',
      render: (r) => <span className="font-semibold text-theme-text">{r.match}</span>,
    },
    {
      key: 'sport',
      header: 'Sport',
      render: (r) => (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-theme-elevated border border-theme-border text-theme-secondary">
          {r.sport}
        </span>
      ),
    },
    {
      key: 'predictedOutcome',
      header: 'Predicted Outcome',
      render: (r) => <span className="text-theme-text">{r.predictedOutcome}</span>,
    },
    {
      key: 'probability',
      header: 'Probability',
      align: 'right',
      render: (r) => (
        <span className="font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
          {r.probability.toFixed(1)}%
        </span>
      ),
    },
    {
      key: 'analysisDate',
      header: 'Analysis Date',
      align: 'right',
      render: (r) => <span className="text-theme-muted tabular-nums">{r.analysisDate}</span>,
    },
  ];

  const quickAccessItems = [
    {
      title: 'Football Analyzer',
      desc: 'Poisson goal expectation & 11x11 scoreline probability matrix.',
      path: '/football',
      icon: CircleDot,
      color: 'var(--accent-primary)',
    },
    {
      title: 'Cricket Analyzer',
      desc: 'T20 run chase logistic win probability & score projection.',
      path: '/cricket',
      icon: Flame,
      color: 'var(--color-success)',
    },
    {
      title: 'Match Prediction Lab',
      desc: 'Interactive "What If?" before/after strength sensitivity testing.',
      path: '/prediction-lab',
      icon: FlaskConical,
      color: 'var(--color-warning)',
    },
    {
      title: 'Interactive Demo',
      desc: 'Guided presentation mode designed for classroom walkthroughs.',
      path: '/demo',
      icon: Presentation,
      color: 'var(--accent-secondary)',
    },
    {
      title: '3D Probability Lab',
      desc: 'Interactive 3D surfaces for football, cricket & scorelines.',
      path: '/3d-lab',
      icon: Box,
      color: 'var(--color-danger)',
    },
    {
      title: 'Probability vs Reality',
      desc: 'Evaluate calibration and multiclass Brier Score across 10 matches.',
      path: '/probability-vs-reality',
      icon: Scale,
      color: 'var(--color-success)',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {OVERVIEW_STAT_CARDS.map((card, idx) => (
          <StatCard
            key={card.id}
            title={card.title}
            value={card.value}
            decimals={card.decimals}
            suffix={card.suffix}
            subtitle={card.subtitle}
            badge={card.badge}
            icon={statIcons[idx]}
            accent={statAccents[idx]}
          />
        ))}
      </div>

      {/* Featured Match & Probability Distribution */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 space-y-4">
          <MatchCard
            homeTeam={FEATURED_MATCH_SAMPLE.homeTeam}
            homeInitials={FEATURED_MATCH_SAMPLE.homeInitials}
            awayTeam={FEATURED_MATCH_SAMPLE.awayTeam}
            awayInitials={FEATURED_MATCH_SAMPLE.awayInitials}
            league={FEATURED_MATCH_SAMPLE.league}
            homeWinProb={FEATURED_MATCH_SAMPLE.homeWinProb}
            drawProb={FEATURED_MATCH_SAMPLE.drawProb}
            awayWinProb={FEATURED_MATCH_SAMPLE.awayWinProb}
            note={FEATURED_MATCH_SAMPLE.note}
            onAnalyze={() => navigate('/football')}
            actionLabel="Open Match Analysis"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <ProbabilityCard
              label={`${FEATURED_MATCH_SAMPLE.homeTeam} Win`}
              probability={FEATURED_MATCH_SAMPLE.homeWinProb}
              subtitle="Sample illustration"
              tone="primary"
              highlight
            />
            <ProbabilityCard
              label="Draw"
              probability={FEATURED_MATCH_SAMPLE.drawProb}
              subtitle="Sample illustration"
              tone="warning"
            />
            <ProbabilityCard
              label={`${FEATURED_MATCH_SAMPLE.awayTeam} Win`}
              probability={FEATURED_MATCH_SAMPLE.awayWinProb}
              subtitle="Sample illustration"
              tone="danger"
            />
          </div>
        </div>

        <div className="xl:col-span-5 flex flex-col gap-6">
          <ChartCard
            title="Probability Distribution"
            subtitle="Sample aggregate match outcome breakdown"
            action={
              <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-theme-elevated border border-theme-border text-theme-muted">
                <BarChart2 className="w-3.5 h-3.5" />
                Sample Data
              </span>
            }
            className="flex-1"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={OVERVIEW_PROBABILITY_DISTRIBUTION}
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
                    axisLine={{ stroke: theme.colors.border }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 70]}
                    unit="%"
                    tick={{ fill: theme.colors.textSecondary, fontSize: 12 }}
                    axisLine={{ stroke: theme.colors.border }}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<GraphTooltip valueSuffix="%" />}
                    cursor={{ fill: theme.colors.elevated, opacity: 0.45 }}
                  />
                  <Bar dataKey="probability" name="Outcome Share" radius={[8, 8, 0, 0]} maxBarSize={64}>
                    {OVERVIEW_PROBABILITY_DISTRIBUTION.map((_, index) => (
                      <Cell key={index} fill={barColors[index % barColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* Sports Analytics Overview */}
          <div className="sportiq-card p-5 space-y-2">
            <h3 className="text-base font-semibold text-theme-text">
              Sports Analytics Overview
            </h3>
            <p className="text-sm text-theme-muted leading-relaxed">
              Probability helps estimate the likelihood of different sports outcomes using
              historical performance, team statistics, and mathematical models.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Access Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-theme-text">Quick Access</h2>
          <span className="text-xs text-theme-muted">
            Interactive calculators, simulations & 3D visualizations
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickAccessItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className="sportiq-card p-4 flex items-start gap-3.5 hover:border-theme-primary transition-all group"
              >
                <div
                  className="p-2.5 rounded-xl shrink-0"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${item.color} 15%, transparent)`,
                    color: item.color,
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm text-theme-text group-hover:underline">
                    {item.title}
                  </h3>
                  <p className="text-xs text-theme-muted mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Analysis Table */}
      <ChartCard
        title="Recent Analysis"
        subtitle="Illustrative sample match analyses across supported sports"
        action={
          <span className="text-xs text-theme-muted px-2.5 py-1 rounded-full bg-theme-elevated border border-theme-border">
            Sample Dataset
          </span>
        }
      >
        <DataTable
          columns={columns}
          data={RECENT_ANALYSIS_RECORDS}
          rowKey={(r) => r.id}
        />
      </ChartCard>
    </div>
  );
};
