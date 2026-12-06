import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Dices,
  Play,
  ShieldAlert,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
import { useOptionalAuditLog } from '../context/AuditLogContext';
import { useTheme } from '../context/ThemeContext';
import { SportType } from '../types/sports';
import {
  CoinTossSimResult,
  FreeThrowSimResult,
  MonteCarloMatchResult,
  PenaltyShootoutResult,
  runMonteCarloMatchSimulation,
  simulateCoinTosses,
  simulateFreeThrows,
  simulatePenaltyShootouts,
} from '../utils/monteCarlo';

type SimTab = 'coin' | 'penalty' | 'freethrow' | 'montecarlo';

export const ProbabilitySimulator: React.FC = () => {
  const { theme } = useTheme();
  const audit = useOptionalAuditLog();
  const [activeTab, setActiveTab] = useState<SimTab>('coin');

  // A. Coin Toss
  const [tossCount, setTossCount] = useState<number>(1000);
  const [coinResult, setCoinResult] = useState<CoinTossSimResult>(() =>
    simulateCoinTosses(1000)
  );

  // B. Penalty Shootout
  const [penRateA, setPenRateA] = useState<number>(78);
  const [penRateB, setPenRateB] = useState<number>(72);
  const [penCount, setPenCount] = useState<number>(500);
  const [penResult, setPenResult] = useState<PenaltyShootoutResult>(() =>
    simulatePenaltyShootouts(78, 72, 500)
  );
  const [animStep, setAnimStep] = useState<number>(5);
  const [isAnimatingPen, setIsAnimatingPen] = useState<boolean>(false);

  // C. Basketball Free Throws
  const [ftRate, setFtRate] = useState<number>(82);
  const [ftAttempts, setFtAttempts] = useState<number>(100);
  const [ftResult, setFtResult] = useState<FreeThrowSimResult>(() =>
    simulateFreeThrows(82, 100)
  );

  // D. Monte Carlo Match Simulator
  const [mcSport, setMcSport] = useState<SportType>('Football');
  const [mcStrengthA, setMcStrengthA] = useState<number>(80);
  const [mcStrengthB, setMcStrengthB] = useState<number>(68);
  const [mcSimCount, setMcSimCount] = useState<number>(5000);
  const [mcResult, setMcResult] = useState<MonteCarloMatchResult>(() =>
    runMonteCarloMatchSimulation('Football', 80, 68, 5000)
  );

  useEffect(() => {
    if (!isAnimatingPen) return;
    if (animStep >= 5) {
      setIsAnimatingPen(false);
      return;
    }
    const timer = window.setTimeout(() => setAnimStep((s) => s + 1), 480);
    return () => window.clearTimeout(timer);
  }, [isAnimatingPen, animStep]);

  const handleRunPenalty = () => {
    const res = simulatePenaltyShootouts(penRateA, penRateB, penCount);
    setPenResult(res);
    setAnimStep(0);
    setIsAnimatingPen(true);
    audit?.recordEvent(
      'SIMULATION_RUN',
      'PENALTY_SIMULATION',
      `Simulated ${res.shootouts} shootouts (A: ${penRateA}%, B: ${penRateB}%).`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-theme-text">
            Sports Probability Simulator
          </h2>
          <p className="text-sm text-theme-muted mt-1">
            Genuine randomized simulations illustrating empirical frequency vs theoretical
            probability.
          </p>
        </div>
      </div>

      {/* Tool Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { id: 'coin' as SimTab, label: 'Coin Toss Simulation', icon: Coins },
          { id: 'penalty' as SimTab, label: 'Penalty Shootout', icon: ShieldAlert },
          { id: 'freethrow' as SimTab, label: 'Free Throw Simulator', icon: Target },
          { id: 'montecarlo' as SimTab, label: 'Monte Carlo Match', icon: Dices },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all ${
                active ? 'text-white shadow-sm' : 'text-theme-text bg-theme-card hover:border-theme-primary'
              }`}
              style={
                active
                  ? {
                      backgroundColor: 'var(--accent-primary)',
                      borderColor: 'var(--accent-primary)',
                    }
                  : undefined
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-xs sm:text-sm font-semibold">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* A. COIN TOSS SIMULATION */}
      {activeTab === 'coin' && (
        <div className="space-y-6">
          <div className="sportiq-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-semibold text-base text-theme-text">
                A. Coin Toss Simulation (Law of Large Numbers)
              </h3>
              <p className="text-xs text-theme-muted">
                Select trial count and run fresh random tosses to watch experimental probability
                converge toward 50.0%.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {[100, 500, 1000, 5000, 10000].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setTossCount(n);
                    setCoinResult(simulateCoinTosses(n));
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    tossCount === n
                      ? 'text-white'
                      : 'bg-theme-elevated border-theme-border text-theme-text'
                  }`}
                  style={
                    tossCount === n
                      ? {
                          backgroundColor: 'var(--accent-primary)',
                          borderColor: 'var(--accent-primary)',
                        }
                      : undefined
                  }
                >
                  {n.toLocaleString()}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCoinResult(simulateCoinTosses(tossCount))}
                className="sportiq-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                Run Tosses
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sportiq-card p-4">
              <p className="text-xs text-theme-muted">Heads Count</p>
              <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">
                {coinResult.heads.toLocaleString()}
              </p>
            </div>
            <div className="sportiq-card p-4">
              <p className="text-xs text-theme-muted">Tails Count</p>
              <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">
                {coinResult.tails.toLocaleString()}
              </p>
            </div>
            <div className="sportiq-card p-4">
              <p className="text-xs text-theme-muted">Experimental P(Heads)</p>
              <p
                className="text-2xl font-bold tabular-nums mt-1"
                style={{ color: 'var(--accent-primary)' }}
              >
                {(coinResult.expHeadsProb * 100).toFixed(2)}%
              </p>
              <p className="text-[11px] text-theme-muted">Theoretical: 50.00%</p>
            </div>
            <div className="sportiq-card p-4">
              <p className="text-xs text-theme-muted">Experimental P(Tails)</p>
              <p
                className="text-2xl font-bold tabular-nums mt-1"
                style={{ color: 'var(--color-success)' }}
              >
                {(coinResult.expTailsProb * 100).toFixed(2)}%
              </p>
              <p className="text-[11px] text-theme-muted">Theoretical: 50.00%</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Experimental vs Theoretical Bar Chart">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      {
                        side: 'Heads',
                        Experimental: Number((coinResult.expHeadsProb * 100).toFixed(2)),
                        Theoretical: 50,
                      },
                      {
                        side: 'Tails',
                        Experimental: Number((coinResult.expTailsProb * 100).toFixed(2)),
                        Theoretical: 50,
                      },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.colors.border} vertical={false} />
                    <XAxis dataKey="side" tick={{ fill: theme.colors.textSecondary, fontSize: 12 }} />
                    <YAxis domain={[0, 100]} unit="%" tick={{ fill: theme.colors.textSecondary, fontSize: 12 }} />
                    <Tooltip content={<GraphTooltip valueSuffix="%" />} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Experimental" fill={theme.colors.primary} radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Theoretical" fill={theme.colors.warning} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Probability Convergence Chart"
              subtitle="Demonstrating the Law of Large Numbers as trials increase"
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={coinResult.convergenceSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.colors.border} />
                    <XAxis
                      dataKey="trial"
                      tick={{ fill: theme.colors.textSecondary, fontSize: 11 }}
                    />
                    <YAxis
                      domain={[25, 75]}
                      unit="%"
                      tick={{ fill: theme.colors.textSecondary, fontSize: 11 }}
                    />
                    <Tooltip content={<GraphTooltip valueSuffix="%" />} />
                    <ReferenceLine
                      y={50}
                      stroke={theme.colors.warning}
                      strokeDasharray="4 4"
                      label={{ value: '50% Theoretical', fill: theme.colors.warning, fontSize: 11 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="experimentalHeadsPct"
                      name="Cumulative Heads %"
                      stroke={theme.colors.primary}
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>
        </div>
      )}

      {/* B. PENALTY SHOOTOUT SIMULATOR */}
      {activeTab === 'penalty' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-5 sportiq-card p-5 space-y-4">
              <h3 className="font-semibold text-base text-theme-text">
                B. Penalty Shootout Simulator
              </h3>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-theme-muted">Team A Penalty Success Rate</span>
                  <span className="font-bold tabular-nums text-theme-text">{penRateA}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={98}
                  value={penRateA}
                  onChange={(e) => setPenRateA(Number(e.target.value))}
                  className="sportiq-slider w-full"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-theme-muted">Team B Penalty Success Rate</span>
                  <span className="font-bold tabular-nums text-theme-text">{penRateB}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={98}
                  value={penRateB}
                  onChange={(e) => setPenRateB(Number(e.target.value))}
                  className="sportiq-slider w-full"
                />
              </div>

              <div className="space-y-2">
                <span className="text-xs text-theme-muted block">Number of Shootouts</span>
                <div className="flex gap-2">
                  {[100, 500, 1000].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setPenCount(c)}
                      className={`flex-1 py-2 rounded-lg text-xs font-semibold border ${
                        penCount === c
                          ? 'text-white'
                          : 'bg-theme-elevated border-theme-border text-theme-text'
                      }`}
                      style={
                        penCount === c
                          ? {
                              backgroundColor: 'var(--accent-primary)',
                              borderColor: 'var(--accent-primary)',
                            }
                          : undefined
                      }
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleRunPenalty}
                className="sportiq-btn-primary w-full py-2.5 text-sm inline-flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                Simulate {penCount} Shootouts & Animate
              </button>
            </div>

            <div className="xl:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sportiq-card p-4">
                  <p className="text-xs text-theme-muted">Team A Wins</p>
                  <p
                    className="text-2xl font-bold tabular-nums mt-1"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    {penResult.teamAWins}
                  </p>
                  <p className="text-xs text-theme-muted">
                    {penResult.teamAWinPct.toFixed(1)}%
                  </p>
                </div>
                <div className="sportiq-card p-4">
                  <p className="text-xs text-theme-muted">Draws (After 5 Kicks)</p>
                  <p
                    className="text-2xl font-bold tabular-nums mt-1"
                    style={{ color: 'var(--color-warning)' }}
                  >
                    {penResult.draws}
                  </p>
                  <p className="text-xs text-theme-muted">{penResult.drawPct.toFixed(1)}%</p>
                </div>
                <div className="sportiq-card p-4">
                  <p className="text-xs text-theme-muted">Team B Wins</p>
                  <p
                    className="text-2xl font-bold tabular-nums mt-1"
                    style={{ color: 'var(--color-danger)' }}
                  >
                    {penResult.teamBWins}
                  </p>
                  <p className="text-xs text-theme-muted">
                    {penResult.teamBWinPct.toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Interactive Penalty Shootout Animation */}
              <div className="sportiq-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm text-theme-text">
                    Interactive Sample 5-Kick Shootout Animation
                  </h4>
                  <span className="text-xs text-theme-muted tabular-nums">
                    Round {Math.min(animStep, 5)} / 5
                  </span>
                </div>

                <div className="space-y-3">
                  {(['A', 'B'] as const).map((team) => (
                    <div key={team} className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-theme-text w-20">
                        Team {team}
                      </span>
                      <div className="flex-1 grid grid-cols-5 gap-2">
                        {penResult.sampleShootout.map((kick, idx) => {
                          const revealed = idx < animStep;
                          const scored = team === 'A' ? kick.teamAScored : kick.teamBScored;
                          return (
                            <div
                              key={idx}
                              className="h-10 rounded-lg border flex items-center justify-center transition-all duration-300"
                              style={{
                                backgroundColor: !revealed
                                  ? 'var(--bg-elevated)'
                                  : scored
                                  ? 'color-mix(in srgb, var(--color-success) 18%, transparent)'
                                  : 'color-mix(in srgb, var(--color-danger) 18%, transparent)',
                                borderColor: !revealed
                                  ? 'var(--border-color)'
                                  : scored
                                  ? 'var(--color-success)'
                                  : 'var(--color-danger)',
                              }}
                            >
                              {!revealed ? (
                                <span className="text-xs text-theme-muted">#{idx + 1}</span>
                              ) : scored ? (
                                <CheckCircle2
                                  className="w-5 h-5"
                                  style={{ color: 'var(--color-success)' }}
                                />
                              ) : (
                                <XCircle
                                  className="w-5 h-5"
                                  style={{ color: 'var(--color-danger)' }}
                                />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* C. BASKETBALL FREE THROW SIMULATOR */}
      {activeTab === 'freethrow' && (
        <div className="space-y-6">
          <div className="sportiq-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2 flex-1 min-w-[240px]">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-theme-text">
                  Player Free Throw Success Rate
                </span>
                <span className="font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                  {ftRate}%
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={99}
                value={ftRate}
                onChange={(e) => setFtRate(Number(e.target.value))}
                className="sportiq-slider w-full"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[10, 50, 100, 500, 1000].map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => {
                    setFtAttempts(a);
                    setFtResult(simulateFreeThrows(ftRate, a));
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    ftAttempts === a
                      ? 'text-white'
                      : 'bg-theme-elevated border-theme-border text-theme-text'
                  }`}
                  style={
                    ftAttempts === a
                      ? {
                          backgroundColor: 'var(--accent-primary)',
                          borderColor: 'var(--accent-primary)',
                        }
                      : undefined
                  }
                >
                  {a} shots
                </button>
              ))}
              <button
                type="button"
                onClick={() => setFtResult(simulateFreeThrows(ftRate, ftAttempts))}
                className="sportiq-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                Shoot
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="sportiq-card p-4">
              <p className="text-xs text-theme-muted">Successful Shots</p>
              <p
                className="text-2xl font-bold tabular-nums mt-1"
                style={{ color: 'var(--color-success)' }}
              >
                {ftResult.made}
              </p>
            </div>
            <div className="sportiq-card p-4">
              <p className="text-xs text-theme-muted">Missed Shots</p>
              <p
                className="text-2xl font-bold tabular-nums mt-1"
                style={{ color: 'var(--color-danger)' }}
              >
                {ftResult.missed}
              </p>
            </div>
            <div className="sportiq-card p-4">
              <p className="text-xs text-theme-muted">Experimental Success Rate</p>
              <p
                className="text-2xl font-bold tabular-nums mt-1"
                style={{ color: 'var(--accent-primary)' }}
              >
                {ftResult.experimentalRatePct.toFixed(1)}%
              </p>
            </div>
            <div className="sportiq-card p-4">
              <p className="text-xs text-theme-muted">Theoretical Success Rate</p>
              <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">
                {ftResult.theoreticalRatePct.toFixed(1)}%
              </p>
            </div>
          </div>

          <ChartCard
            title="Free Throw Convergence Graph"
            subtitle="Binomial trial success rate over attempts"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ftResult.progression}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.colors.border} />
                  <XAxis dataKey="attempt" tick={{ fill: theme.colors.textSecondary, fontSize: 11 }} />
                  <YAxis domain={[0, 100]} unit="%" tick={{ fill: theme.colors.textSecondary, fontSize: 11 }} />
                  <Tooltip content={<GraphTooltip valueSuffix="%" />} />
                  <ReferenceLine
                    y={ftResult.theoreticalRatePct}
                    stroke={theme.colors.warning}
                    strokeDasharray="4 4"
                  />
                  <Line
                    type="monotone"
                    dataKey="experimentalPct"
                    name="Experimental %"
                    stroke={theme.colors.success}
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      )}

      {/* D. MONTE CARLO MATCH SIMULATOR */}
      {activeTab === 'montecarlo' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-5 sportiq-card p-5 space-y-4">
              <h3 className="font-semibold text-base text-theme-text flex items-center gap-2">
                <Trophy className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                D. Monte Carlo Match Simulator
              </h3>

              <div className="flex gap-2">
                {(['Football', 'Cricket', 'Basketball'] as SportType[]).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setMcSport(sp)}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold border ${
                      mcSport === sp
                        ? 'text-white'
                        : 'bg-theme-elevated border-theme-border text-theme-text'
                    }`}
                    style={
                      mcSport === sp
                        ? {
                            backgroundColor: 'var(--accent-primary)',
                            borderColor: 'var(--accent-primary)',
                          }
                        : undefined
                    }
                  >
                    {sp}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-theme-muted">Team A Strength</span>
                  <span className="font-bold tabular-nums text-theme-text">
                    {mcStrengthA}/100
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={mcStrengthA}
                  onChange={(e) => setMcStrengthA(Number(e.target.value))}
                  className="sportiq-slider w-full"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-theme-muted">Team B Strength</span>
                  <span className="font-bold tabular-nums text-theme-text">
                    {mcStrengthB}/100
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={mcStrengthB}
                  onChange={(e) => setMcStrengthB(Number(e.target.value))}
                  className="sportiq-slider w-full"
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-xs text-theme-muted block">Simulation Count</span>
                <div className="flex gap-2">
                  {[1000, 5000, 10000].map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setMcSimCount(cnt)}
                      className={`flex-1 py-2 rounded-lg text-xs font-semibold border ${
                        mcSimCount === cnt
                          ? 'text-white'
                          : 'bg-theme-elevated border-theme-border text-theme-text'
                      }`}
                      style={
                        mcSimCount === cnt
                          ? {
                              backgroundColor: 'var(--accent-primary)',
                              borderColor: 'var(--accent-primary)',
                            }
                          : undefined
                      }
                    >
                      {cnt.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setMcResult(
                    runMonteCarloMatchSimulation(
                      mcSport,
                      mcStrengthA,
                      mcStrengthB,
                      mcSimCount
                    )
                  )
                }
                className="sportiq-btn-primary w-full py-2.5 text-sm inline-flex items-center justify-center gap-2"
              >
                <Dices className="w-4 h-4" />
                Run {mcSimCount.toLocaleString()} Monte Carlo Matches
              </button>

              <p className="text-xs text-theme-muted leading-relaxed pt-1 border-t border-theme-border">
                Monte Carlo simulation estimates the probability of different outcomes by
                repeatedly simulating a match under defined assumptions.
              </p>
            </div>

            <div className="xl:col-span-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sportiq-card p-4">
                  <p className="text-xs text-theme-muted">Team A Wins</p>
                  <p
                    className="text-2xl font-bold tabular-nums mt-1"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    {mcResult.teamAWins.toLocaleString()}
                  </p>
                  <p className="text-xs text-theme-muted">
                    {mcResult.teamAWinPct.toFixed(1)}%
                  </p>
                </div>
                <div className="sportiq-card p-4">
                  <p className="text-xs text-theme-muted">
                    {mcResult.sport === 'Basketball' ? 'Simulations Run' : 'Draws / Ties'}
                  </p>
                  <p
                    className="text-2xl font-bold tabular-nums mt-1"
                    style={{ color: 'var(--color-warning)' }}
                  >
                    {mcResult.sport === 'Basketball'
                      ? mcResult.simulations.toLocaleString()
                      : mcResult.draws.toLocaleString()}
                  </p>
                  <p className="text-xs text-theme-muted">
                    {mcResult.sport === 'Basketball'
                      ? 'OT resolves ties'
                      : `${mcResult.drawPct.toFixed(1)}%`}
                  </p>
                </div>
                <div className="sportiq-card p-4">
                  <p className="text-xs text-theme-muted">Team B Wins</p>
                  <p
                    className="text-2xl font-bold tabular-nums mt-1"
                    style={{ color: 'var(--color-danger)' }}
                  >
                    {mcResult.teamBWins.toLocaleString()}
                  </p>
                  <p className="text-xs text-theme-muted">
                    {mcResult.teamBWinPct.toFixed(1)}%
                  </p>
                </div>
              </div>

              <div className="sportiq-card p-5 space-y-3">
                <ProbabilityBar
                  label={`Team A Win Rate (${mcResult.simulations.toLocaleString()} trials)`}
                  percentage={mcResult.teamAWinPct}
                  tone="primary"
                />
                {mcResult.sport !== 'Basketball' && (
                  <ProbabilityBar
                    label="Draw / Tie Rate"
                    percentage={mcResult.drawPct}
                    tone="warning"
                  />
                )}
                <ProbabilityBar
                  label="Team B Win Rate"
                  percentage={mcResult.teamBWinPct}
                  tone="danger"
                />
              </div>

              <ChartCard
                title="Monte Carlo Outcome Distribution"
                subtitle={`${mcResult.sport} | Avg Simulated Score: ${mcResult.avgScoreA.toFixed(
                  1
                )} vs ${mcResult.avgScoreB.toFixed(1)}`}
              >
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        {
                          outcome: 'Team A Wins',
                          pct: Number(mcResult.teamAWinPct.toFixed(1)),
                          fill: theme.colors.primary,
                        },
                        ...(mcResult.sport !== 'Basketball'
                          ? [
                              {
                                outcome: 'Draws',
                                pct: Number(mcResult.drawPct.toFixed(1)),
                                fill: theme.colors.warning,
                              },
                            ]
                          : []),
                        {
                          outcome: 'Team B Wins',
                          pct: Number(mcResult.teamBWinPct.toFixed(1)),
                          fill: theme.colors.danger,
                        },
                      ]}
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
                      <Bar dataKey="pct" name="Simulated Share" radius={[8, 8, 0, 0]} maxBarSize={70}>
                        <Cell fill={theme.colors.primary} />
                        {mcResult.sport !== 'Basketball' && <Cell fill={theme.colors.warning} />}
                        <Cell fill={theme.colors.danger} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
