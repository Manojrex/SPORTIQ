import React, { useState } from 'react';
import { Award, Info, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard } from '../components/ChartCard';
import { GraphTooltip } from '../components/GraphTooltip';
import { useTheme } from '../context/ThemeContext';
import {
  SAMPLE_BASKETBALL_PLAYERS,
  SAMPLE_CRICKET_PLAYERS,
  SAMPLE_FOOTBALL_PLAYERS,
} from '../data/samplePlayers';
import { SportType } from '../types/sports';
import {
  basketballEfficiencyIndex,
  cricketAllRoundIndex,
  shotConversionRate,
} from '../utils/statistics';

export const PlayerStatistics: React.FC = () => {
  const { theme } = useTheme();
  const [sport, setSport] = useState<SportType>('Football');
  const [selectedIdxA, setSelectedIdxA] = useState<number>(0);
  const [selectedIdxB, setSelectedIdxB] = useState<number>(1);

  const handleSportSwitch = (next: SportType) => {
    setSport(next);
    setSelectedIdxA(0);
    setSelectedIdxB(1);
  };

  // Football view
  const fbA = SAMPLE_FOOTBALL_PLAYERS[selectedIdxA] ?? SAMPLE_FOOTBALL_PLAYERS[0];
  const fbB = SAMPLE_FOOTBALL_PLAYERS[selectedIdxB] ?? SAMPLE_FOOTBALL_PLAYERS[1];

  // Cricket view
  const crA = SAMPLE_CRICKET_PLAYERS[selectedIdxA] ?? SAMPLE_CRICKET_PLAYERS[0];
  const crB = SAMPLE_CRICKET_PLAYERS[selectedIdxB] ?? SAMPLE_CRICKET_PLAYERS[1];

  // Basketball view
  const bbA = SAMPLE_BASKETBALL_PLAYERS[selectedIdxA] ?? SAMPLE_BASKETBALL_PLAYERS[0];
  const bbB = SAMPLE_BASKETBALL_PLAYERS[selectedIdxB] ?? SAMPLE_BASKETBALL_PLAYERS[1];

  const currentList =
    sport === 'Football'
      ? SAMPLE_FOOTBALL_PLAYERS
      : sport === 'Cricket'
      ? SAMPLE_CRICKET_PLAYERS
      : SAMPLE_BASKETBALL_PLAYERS;

  const comparisonData =
    sport === 'Football'
      ? [
          { metric: 'Goals', [fbA.name]: fbA.goals, [fbB.name]: fbB.goals },
          { metric: 'Assists', [fbA.name]: fbA.assists, [fbB.name]: fbB.assists },
          { metric: 'Shots on Target', [fbA.name]: fbA.shotsOnTarget, [fbB.name]: fbB.shotsOnTarget },
          { metric: 'Pass Acc %', [fbA.name]: fbA.passAccuracy, [fbB.name]: fbB.passAccuracy },
        ]
      : sport === 'Cricket'
      ? [
          { metric: 'Batting Avg', [crA.name]: crA.battingAverage, [crB.name]: crB.battingAverage },
          { metric: 'Strike Rate', [crA.name]: crA.strikeRate, [crB.name]: crB.strikeRate },
          { metric: 'Wickets', [crA.name]: crA.wickets, [crB.name]: crB.wickets },
          { metric: 'Economy', [crA.name]: crA.economyRate, [crB.name]: crB.economyRate },
        ]
      : [
          { metric: 'Points', [bbA.name]: bbA.points, [bbB.name]: bbB.points },
          { metric: 'Rebounds', [bbA.name]: bbA.rebounds, [bbB.name]: bbB.rebounds },
          { metric: 'Assists', [bbA.name]: bbA.assists, [bbB.name]: bbB.assists },
          { metric: 'FG %', [bbA.name]: bbA.fgPercentage, [bbB.name]: bbB.fgPercentage },
          { metric: 'FT %', [bbA.name]: bbA.ftPercentage, [bbB.name]: bbB.ftPercentage },
        ];

  const radarData =
    sport === 'Football'
      ? [
          { stat: 'Goals', A: Math.min(100, fbA.goals * 4), B: Math.min(100, fbB.goals * 4) },
          { stat: 'Assists', A: Math.min(100, fbA.assists * 5), B: Math.min(100, fbB.assists * 5) },
          { stat: 'Accuracy', A: fbA.passAccuracy, B: fbB.passAccuracy },
          { stat: 'Shots/Match', A: Math.min(100, (fbA.shots / fbA.matches) * 25), B: Math.min(100, (fbB.shots / fbB.matches) * 25) },
          { stat: 'Conversion', A: Math.min(100, shotConversionRate(fbA.goals, fbA.shots) * 3), B: Math.min(100, shotConversionRate(fbB.goals, fbB.shots) * 3) },
        ]
      : sport === 'Cricket'
      ? [
          { stat: 'Runs', A: Math.min(100, crA.runs / 10), B: Math.min(100, crB.runs / 10) },
          { stat: 'Average', A: Math.min(100, crA.battingAverage * 2), B: Math.min(100, crB.battingAverage * 2) },
          { stat: 'Strike Rate', A: Math.min(100, crA.strikeRate / 1.7), B: Math.min(100, crB.strikeRate / 1.7) },
          { stat: 'Wickets', A: Math.min(100, crA.wickets * 2.5), B: Math.min(100, crB.wickets * 2.5) },
          { stat: 'All-Round', A: Math.min(100, cricketAllRoundIndex(crA.battingAverage, crA.strikeRate, crA.wickets, crA.economyRate) / 1.4), B: Math.min(100, cricketAllRoundIndex(crB.battingAverage, crB.strikeRate, crB.wickets, crB.economyRate) / 1.4) },
        ]
      : [
          { stat: 'Points', A: Math.min(100, bbA.points * 3), B: Math.min(100, bbB.points * 3) },
          { stat: 'Rebounds', A: Math.min(100, bbA.rebounds * 7), B: Math.min(100, bbB.rebounds * 7) },
          { stat: 'Assists', A: Math.min(100, bbA.assists * 9), B: Math.min(100, bbB.assists * 9) },
          { stat: 'FG %', A: bbA.fgPercentage, B: bbB.fgPercentage },
          { stat: 'FT %', A: bbA.ftPercentage, B: bbB.ftPercentage },
        ];

  const nameA = sport === 'Football' ? fbA.name : sport === 'Cricket' ? crA.name : bbA.name;
  const nameB = sport === 'Football' ? fbB.name : sport === 'Cricket' ? crB.name : bbB.name;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-theme-text">Player Statistics</h2>
          <p className="text-sm text-theme-muted mt-1">
            Compare sample player statistics and derived performance indicators across sports.
          </p>
        </div>

        <div className="inline-flex rounded-xl p-1 border border-theme-border bg-theme-card">
          {(['Football', 'Cricket', 'Basketball'] as SportType[]).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => handleSportSwitch(sp)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                sport === sp ? 'text-white' : 'text-theme-muted hover:text-theme-text'
              }`}
              style={
                sport === sp ? { backgroundColor: 'var(--accent-primary)' } : undefined
              }
            >
              {sp}
            </button>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="sportiq-card p-3.5 flex items-center gap-2.5 text-xs text-theme-muted">
        <Info className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
        <span>
          <strong>Sample Demonstration Dataset:</strong> The profiles below are illustrative
          academic demonstration datasets and do not represent verified real-world career records.
        </span>
      </div>

      {/* Player Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="sportiq-card p-4 space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-theme-muted flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
            Player A Selector
          </label>
          <select
            value={selectedIdxA}
            onChange={(e) => setSelectedIdxA(Number(e.target.value))}
            className="sportiq-input w-full"
          >
            {currentList.map((p, idx) => (
              <option key={p.id} value={idx}>
                {p.name} — {p.team}
              </option>
            ))}
          </select>
        </div>

        <div className="sportiq-card p-4 space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-theme-muted flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" style={{ color: 'var(--color-danger)' }} />
            Player B Selector (Comparison)
          </label>
          <select
            value={selectedIdxB}
            onChange={(e) => setSelectedIdxB(Number(e.target.value))}
            className="sportiq-input w-full"
          >
            {currentList.map((p, idx) => (
              <option key={p.id} value={idx}>
                {p.name} — {p.team}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary Player Statistics Cards */}
      {sport === 'Football' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Goals', val: fbA.goals },
            { label: 'Assists', val: fbA.assists },
            { label: 'Shots', val: fbA.shots },
            { label: 'Shots on Target', val: fbA.shotsOnTarget },
            { label: 'Pass Accuracy', val: `${fbA.passAccuracy}%` },
            { label: 'Goals / Match', val: fbA.goalsPerMatch.toFixed(2) },
          ].map((s) => (
            <div key={s.label} className="sportiq-card p-4">
              <p className="text-xs text-theme-muted">{s.label}</p>
              <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">{s.val}</p>
              <p className="text-[11px] text-theme-muted mt-1 truncate">{fbA.name}</p>
            </div>
          ))}
        </div>
      )}

      {sport === 'Cricket' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'Runs', val: crA.runs },
            { label: 'Batting Average', val: crA.battingAverage.toFixed(1) },
            { label: 'Strike Rate', val: crA.strikeRate.toFixed(1) },
            { label: 'Wickets', val: crA.wickets },
            { label: 'Economy Rate', val: crA.economyRate > 0 ? crA.economyRate.toFixed(2) : 'N/A' },
          ].map((s) => (
            <div key={s.label} className="sportiq-card p-4">
              <p className="text-xs text-theme-muted">{s.label}</p>
              <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">{s.val}</p>
              <p className="text-[11px] text-theme-muted mt-1 truncate">{crA.name}</p>
            </div>
          ))}
        </div>
      )}

      {sport === 'Basketball' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'Points / Game', val: bbA.points.toFixed(1) },
            { label: 'Rebounds / Game', val: bbA.rebounds.toFixed(1) },
            { label: 'Assists / Game', val: bbA.assists.toFixed(1) },
            { label: 'Field Goal %', val: `${bbA.fgPercentage}%` },
            { label: 'Free Throw %', val: `${bbA.ftPercentage}%` },
          ].map((s) => (
            <div key={s.label} className="sportiq-card p-4">
              <p className="text-xs text-theme-muted">{s.label}</p>
              <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">{s.val}</p>
              <p className="text-[11px] text-theme-muted mt-1 truncate">{bbA.name}</p>
            </div>
          ))}
        </div>
      )}

      {/* Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="sportiq-card p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-theme-muted uppercase">Calculated Performance Indicator</p>
            <p className="font-semibold text-theme-text mt-0.5">{nameA}</p>
            <p className="text-xs text-theme-muted">
              {sport === 'Football'
                ? `Shot Conversion Rate: ${shotConversionRate(fbA.goals, fbA.shots).toFixed(1)}%`
                : sport === 'Cricket'
                ? `All-Round Index: ${cricketAllRoundIndex(
                    crA.battingAverage,
                    crA.strikeRate,
                    crA.wickets,
                    crA.economyRate
                  )}`
                : `Efficiency Rating: ${basketballEfficiencyIndex(
                    bbA.points,
                    bbA.rebounds,
                    bbA.assists,
                    bbA.fgPercentage,
                    bbA.ftPercentage
                  )}`}
            </p>
          </div>
          <Award className="w-7 h-7" style={{ color: 'var(--accent-primary)' }} />
        </div>

        <div className="sportiq-card p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-theme-muted uppercase">Calculated Performance Indicator</p>
            <p className="font-semibold text-theme-text mt-0.5">{nameB}</p>
            <p className="text-xs text-theme-muted">
              {sport === 'Football'
                ? `Shot Conversion Rate: ${shotConversionRate(fbB.goals, fbB.shots).toFixed(1)}%`
                : sport === 'Cricket'
                ? `All-Round Index: ${cricketAllRoundIndex(
                    crB.battingAverage,
                    crB.strikeRate,
                    crB.wickets,
                    crB.economyRate
                  )}`
                : `Efficiency Rating: ${basketballEfficiencyIndex(
                    bbB.points,
                    bbB.rebounds,
                    bbB.assists,
                    bbB.fgPercentage,
                    bbB.ftPercentage
                  )}`}
            </p>
          </div>
          <Award className="w-7 h-7" style={{ color: 'var(--color-danger)' }} />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Player Comparison Graph"
          subtitle="Side-by-side statistical metrics"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.colors.border} vertical={false} />
                <XAxis dataKey="metric" tick={{ fill: theme.colors.textSecondary, fontSize: 11 }} />
                <YAxis tick={{ fill: theme.colors.textSecondary, fontSize: 11 }} />
                <Tooltip content={<GraphTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey={nameA} fill={theme.colors.primary} radius={[6, 6, 0, 0]} />
                <Bar dataKey={nameB} fill={theme.colors.danger} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Normalized Performance Radar"
          subtitle="Multi-dimensional profile comparison (0–100 normalized scale)"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke={theme.colors.border} />
                <PolarAngleAxis
                  dataKey="stat"
                  tick={{ fill: theme.colors.textSecondary, fontSize: 11 }}
                />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name={nameA}
                  dataKey="A"
                  stroke={theme.colors.primary}
                  fill={theme.colors.primary}
                  fillOpacity={0.25}
                />
                <Radar
                  name={nameB}
                  dataKey="B"
                  stroke={theme.colors.danger}
                  fill={theme.colors.danger}
                  fillOpacity={0.2}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Tooltip content={<GraphTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
};
