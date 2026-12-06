import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  CircleDot,
  Flame,
  Play,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { DemoControls } from '../components/DemoControls';
import { ProbabilityBar } from '../components/ProbabilityBar';
import { ProbabilityCard } from '../components/ProbabilityCard';
import { ScorelineHeatmap } from '../components/ScorelineHeatmap';
import {
  BASKETBALL_DEMO_SAMPLE,
  CRICKET_DEMO_SAMPLE,
  FOOTBALL_PRESETS,
} from '../data/sampleStatistics';
import { calculateBasketballProbabilities } from '../utils/basketball';
import { calculateCricketChase } from '../utils/cricket';
import { calculateFootballProbabilities } from '../utils/football';

type DemoSport = 'football' | 'cricket' | 'basketball';

const FOOTBALL_STEPS = [
  {
    title: 'Step 1: Match Information',
    description:
      'Loading illustrative fixture: Manchester City (Home) vs Liverpool (Away) in a balanced high-scoring matchup.',
  },
  {
    title: 'Step 2: Team Statistics & Strengths',
    description:
      'Comparing attacking strength (86 vs 84), defensive rating (8 vs 7), recent form (8/10 vs 8/10), and +14% home advantage.',
  },
  {
    title: 'Step 3: Apply the Poisson Model',
    description:
      'Computing expected goals (λ): Manchester City λH and Liverpool λA from normalized attack, defense, form, and venue factors.',
  },
  {
    title: 'Step 4: Calculate Scoreline Probabilities',
    description:
      'Evaluating independent Poisson probabilities P(X=k) = (λ^k × e^-λ)/k! across 0–10 goals per team.',
  },
  {
    title: 'Step 5: Display Outcome Probability Bars',
    description:
      'Summing matrix regions: Home Win (h > a), Draw (h = a), and Away Win (h < a) into normalized match probabilities.',
  },
  {
    title: 'Step 6: Show Scoreline Heatmap',
    description:
      'Visualizing the 7×7 core scoreline probability grid where darker accent intensity marks higher likelihood.',
  },
  {
    title: 'Step 7: Highlight Most Likely Scoreline',
    description:
      'Identifying the peak joint probability cell in the Poisson scoreline distribution.',
  },
  {
    title: 'Step 8: Final Probability Result',
    description:
      'Synthesizing why home advantage and slightly higher attacking strength tilt the outcome probability.',
  },
];

const CRICKET_STEPS = [
  {
    title: 'Step 1: Initial T20 Chase State (15.0 Overs)',
    description:
      'Target 180, Score 120/4 after 15.0 overs. 60 runs needed from 30 balls (RRR: 12.00 vs CRR: 8.00).',
    state: { ...CRICKET_DEMO_SAMPLE },
  },
  {
    title: 'Step 2: More Runs Scored (+22 runs in 1.3 overs)',
    description:
      'Score surges to 142/4 after 16.3 overs. Required Run Rate drops and batting win probability rises sharply.',
    state: {
      ...CRICKET_DEMO_SAMPLE,
      currentScore: 142,
      oversCompleted: '16.3',
      wicketsLost: 4,
    },
  },
  {
    title: 'Step 3: Crucial Wicket Falls! (145/6 after 17.2 overs)',
    description:
      'Two quick wickets fall. Loss of wickets in hand compresses the logistic z-score and swings probability back to the bowling side.',
    state: {
      ...CRICKET_DEMO_SAMPLE,
      currentScore: 145,
      oversCompleted: '17.2',
      wicketsLost: 6,
    },
  },
  {
    title: 'Step 4: Overs Decrease & RRR Climbs (158/7 after 19.0 overs)',
    description:
      '22 needed off the final 6 balls (RRR 22.00) with only 3 wickets left — defending team becomes heavy favorite.',
    state: {
      ...CRICKET_DEMO_SAMPLE,
      currentScore: 158,
      oversCompleted: '19.0',
      wicketsLost: 7,
    },
  },
];

const BASKETBALL_STEPS = [
  {
    title: 'Step 1: Balanced Matchup (No Home Advantage)',
    description:
      'Equal recent form (7/10 vs 7/10) and neutral court: win probabilities remain close to 50–50.',
    input: {
      ...BASKETBALL_DEMO_SAMPLE,
      homeForm: 7,
      awayForm: 7,
      homeAdvantage: false,
    },
  },
  {
    title: 'Step 2: Adding Home Court Advantage (+3.2 pts)',
    description:
      'Activating home venue advantage increases expected home score and shifts win probability upward via the logistic curve.',
    input: {
      ...BASKETBALL_DEMO_SAMPLE,
      homeForm: 7,
      awayForm: 7,
      homeAdvantage: true,
    },
  },
  {
    title: 'Step 3: Superior Team Strength & Form',
    description:
      'Home team improves scoring average to 118.5 and form to 9/10 while away form dips to 5/10, widening point differential.',
    input: {
      ...BASKETBALL_DEMO_SAMPLE,
      homeAvgPoints: 118.5,
      homeForm: 9,
      awayForm: 5,
      homeAdvantage: true,
    },
  },
];

export const InteractiveDemo: React.FC = () => {
  const [selectedSport, setSelectedSport] = useState<DemoSport>('football');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const footballInput = FOOTBALL_PRESETS[0].data;
  const footballResult = useMemo(
    () => calculateFootballProbabilities(footballInput),
    [footballInput]
  );

  const stepsForSport =
    selectedSport === 'football'
      ? FOOTBALL_STEPS
      : selectedSport === 'cricket'
      ? CRICKET_STEPS
      : BASKETBALL_STEPS;

  const totalSteps = stepsForSport.length;

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isPlaying, stepIndex, totalSteps]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback if browser blocks fullscreen API
    }
  };

  const startSportDemo = (sport: DemoSport) => {
    setSelectedSport(sport);
    setStepIndex(0);
    setHasStarted(true);
    setIsPlaying(true);
  };

  const currentStepMeta = stepsForSport[stepIndex] ?? stepsForSport[0];

  const cricketStepData = CRICKET_STEPS[Math.min(stepIndex, CRICKET_STEPS.length - 1)];
  const cricketResult = useMemo(
    () => calculateCricketChase(cricketStepData.state),
    [cricketStepData]
  );

  const basketballStepData =
    BASKETBALL_STEPS[Math.min(stepIndex, BASKETBALL_STEPS.length - 1)];
  const basketballResult = useMemo(
    () => calculateBasketballProbabilities(basketballStepData.input),
    [basketballStepData]
  );

  return (
    <div
      ref={containerRef}
      className={`space-y-6 ${
        isFullscreen ? 'p-6 overflow-y-auto h-screen bg-theme-bg' : ''
      }`}
    >
      {/* Top Presentation Header */}
      <div className="sportiq-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="text-xs font-extrabold tracking-widest uppercase px-2.5 py-0.5 rounded-full"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--accent-primary) 16%, transparent)',
                color: 'var(--accent-primary)',
              }}
            >
              SPORTIQ
            </span>
            <span className="text-xs text-theme-muted">Classroom Presentation Mode</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-theme-text mt-1.5">
            Interactive Probability Demonstration
          </h2>
          <p className="text-sm text-theme-muted mt-1">
            Discover how probability changes across different sports.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-theme-muted bg-theme-elevated px-3.5 py-2 rounded-xl border border-theme-border">
          <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          <span>Zero manual data entry required — click Start Demo below</span>
        </div>
      </div>

      {/* Demo Control Panel */}
      <DemoControls
        currentStep={stepIndex}
        totalSteps={totalSteps}
        isPlaying={isPlaying}
        hasStarted={hasStarted}
        stepTitle={currentStepMeta.title}
        stepDescription={currentStepMeta.description}
        onStart={() => {
          setHasStarted(true);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        onResume={() => setIsPlaying(true)}
        onNext={() => {
          setHasStarted(true);
          setIsPlaying(false);
          setStepIndex((s) => Math.min(totalSteps - 1, s + 1));
        }}
        onPrev={() => {
          setIsPlaying(false);
          setStepIndex((s) => Math.max(0, s - 1));
        }}
        onReset={() => {
          setIsPlaying(false);
          setHasStarted(false);
          setStepIndex(0);
        }}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />

      {/* Three Large Sport Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            id: 'football' as DemoSport,
            title: 'Football Probability Demo',
            desc: '8-step Poisson model walkthrough on Manchester City vs Liverpool with scoreline heatmap.',
            icon: CircleDot,
            color: 'var(--accent-primary)',
          },
          {
            id: 'cricket' as DemoSport,
            title: 'Cricket Probability Demo',
            desc: 'T20 run chase demonstration showing dynamic win probability shifts as runs, wickets & overs change.',
            icon: Flame,
            color: 'var(--color-success)',
          },
          {
            id: 'basketball' as DemoSport,
            title: 'Basketball Probability Demo',
            desc: 'Point differential and logistic probability demonstration showing team strength & home advantage.',
            icon: Trophy,
            color: 'var(--color-warning)',
          },
        ].map((card) => {
          const Icon = card.icon;
          const active = selectedSport === card.id;
          return (
            <div
              key={card.id}
              className="sportiq-card p-5 flex flex-col justify-between gap-4 border-2 transition-all"
              style={{
                borderColor: active ? card.color : 'var(--border-color)',
              }}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div
                    className="p-2.5 rounded-xl"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${card.color} 15%, transparent)`,
                      color: card.color,
                    }}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  {active && (
                    <span
                      className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${card.color} 15%, transparent)`,
                        color: card.color,
                      }}
                    >
                      Active Demo
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-theme-text">{card.title}</h3>
                <p className="text-xs text-theme-muted leading-relaxed">{card.desc}</p>
              </div>

              <button
                type="button"
                onClick={() => startSportDemo(card.id)}
                className="sportiq-btn-primary w-full py-2.5 text-sm inline-flex items-center justify-center gap-2"
                style={active ? { backgroundColor: card.color } : undefined}
              >
                <Play className="w-4 h-4" />
                <span>Start Demo</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* FOOTBALL GUIDED 8-STEP DEMONSTRATION */}
      {selectedSport === 'football' && (
        <div className="space-y-6">
          {/* Step Roadmap */}
          <div className="sportiq-card p-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {FOOTBALL_STEPS.map((st, idx) => {
                const done = idx < stepIndex;
                const current = idx === stepIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setHasStarted(true);
                      setStepIndex(idx);
                    }}
                    className="p-2 rounded-lg border text-left transition-all text-[11px]"
                    style={{
                      backgroundColor: current
                        ? 'color-mix(in srgb, var(--accent-primary) 18%, var(--bg-elevated))'
                        : 'var(--bg-elevated)',
                      borderColor: current
                        ? 'var(--accent-primary)'
                        : done
                        ? 'var(--color-success)'
                        : 'var(--border-color)',
                    }}
                  >
                    <div className="flex items-center justify-between font-bold text-theme-text">
                      <span>Step {idx + 1}</span>
                      {done && (
                        <CheckCircle2
                          className="w-3.5 h-3.5"
                          style={{ color: 'var(--color-success)' }}
                        />
                      )}
                    </div>
                    <p className="text-theme-muted truncate mt-0.5">
                      {st.title.replace(/^Step \d+:\s*/, '')}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 1+: Match Information */}
          <div className="sportiq-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs uppercase font-semibold text-theme-muted">
                  Sample Demonstration Match
                </span>
                <h3 className="text-xl font-bold text-theme-text">
                  {footballInput.homeTeam} vs {footballInput.awayTeam}
                </h3>
              </div>
              <span className="text-xs px-3 py-1 rounded-full bg-theme-elevated border border-theme-border text-theme-secondary">
                Home Advantage: {footballInput.homeAdvantage ? 'Enabled (+14%)' : 'Off'}
              </span>
            </div>

            {/* Step 2+: Team Statistics */}
            {stepIndex >= 1 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-theme-border">
                <div className="p-3 rounded-xl bg-theme-elevated border border-theme-border">
                  <span className="text-xs text-theme-muted block">Team Strength</span>
                  <span className="text-lg font-bold tabular-nums text-theme-text">
                    {footballInput.homeStrength} vs {footballInput.awayStrength}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-theme-elevated border border-theme-border">
                  <span className="text-xs text-theme-muted block">Recent Form</span>
                  <span className="text-lg font-bold tabular-nums text-theme-text">
                    {footballInput.homeForm}/10 vs {footballInput.awayForm}/10
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-theme-elevated border border-theme-border">
                  <span className="text-xs text-theme-muted block">Avg Goals / Match</span>
                  <span className="text-lg font-bold tabular-nums text-theme-text">
                    {footballInput.homeAvgGoals} vs {footballInput.awayAvgGoals}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-theme-elevated border border-theme-border">
                  <span className="text-xs text-theme-muted block">Defensive Rating</span>
                  <span className="text-lg font-bold tabular-nums text-theme-text">
                    {footballInput.homeDefense}/10 vs {footballInput.awayDefense}/10
                  </span>
                </div>
              </div>
            )}

            {/* Step 3+: Poisson Expected Goals */}
            {stepIndex >= 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-theme-elevated border border-theme-border">
                  <span className="text-xs text-theme-muted">
                    Poisson Expected Goals ({footballInput.homeTeam})
                  </span>
                  <p
                    className="text-2xl font-bold tabular-nums mt-1"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    λ_H = {footballResult.homeExpectedGoals.toFixed(2)} goals
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-theme-elevated border border-theme-border">
                  <span className="text-xs text-theme-muted">
                    Poisson Expected Goals ({footballInput.awayTeam})
                  </span>
                  <p
                    className="text-2xl font-bold tabular-nums mt-1"
                    style={{ color: 'var(--color-danger)' }}
                  >
                    λ_A = {footballResult.awayExpectedGoals.toFixed(2)} goals
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Step 4 & 5+: Probability Cards & Bars */}
          {stepIndex >= 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <ProbabilityCard
                label={`${footballInput.homeTeam} Win`}
                probability={footballResult.homeWinProb * 100}
                subtitle="Sum of scorelines h > a"
                tone="primary"
                highlight={stepIndex >= 4}
              />
              <ProbabilityCard
                label="Draw"
                probability={footballResult.drawProb * 100}
                subtitle="Sum of scorelines h = a"
                tone="warning"
              />
              <ProbabilityCard
                label={`${footballInput.awayTeam} Win`}
                probability={footballResult.awayWinProb * 100}
                subtitle="Sum of scorelines h < a"
                tone="danger"
              />
            </div>
          )}

          {stepIndex >= 4 && (
            <div className="sportiq-card p-5 space-y-3">
              <h4 className="font-semibold text-sm text-theme-text">
                Normalized Match Outcome Probabilities
              </h4>
              <ProbabilityBar
                label={`${footballInput.homeTeam} Win Probability`}
                percentage={footballResult.homeWinProb * 100}
                tone="primary"
              />
              <ProbabilityBar
                label="Draw Probability"
                percentage={footballResult.drawProb * 100}
                tone="warning"
              />
              <ProbabilityBar
                label={`${footballInput.awayTeam} Win Probability`}
                percentage={footballResult.awayWinProb * 100}
                tone="danger"
              />
            </div>
          )}

          {/* Step 6 & 7+: Scoreline Heatmap & Most Likely Highlight */}
          {stepIndex >= 5 && (
            <div className="sportiq-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-semibold text-base text-theme-text">
                  Poisson Scoreline Probability Heatmap
                </h4>
                {stepIndex >= 6 && (
                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: 'var(--color-success)',
                      color: '#ffffff',
                    }}
                  >
                    Highlighted Peak: {footballResult.mostLikelyScoreline.homeGoals} –{' '}
                    {footballResult.mostLikelyScoreline.awayGoals} (
                    {(footballResult.mostLikelyScoreline.probability * 100).toFixed(1)}%)
                  </span>
                )}
              </div>
              <ScorelineHeatmap
                matrix={footballResult.matrix}
                homeTeam={footballInput.homeTeam}
                awayTeam={footballInput.awayTeam}
                mostLikely={footballResult.mostLikelyScoreline}
                maxDisplayGoals={6}
              />
            </div>
          )}

          {/* Step 8: Final Explanation */}
          {stepIndex >= 7 && (
            <div
              className="sportiq-card p-5 border-2 space-y-2"
              style={{ borderColor: 'var(--color-success)' }}
            >
              <h4 className="font-bold text-base text-theme-text">
                Step 8 Conclusion: Interpreting the Probability Result
              </h4>
              <p className="text-sm text-theme-muted leading-relaxed">
                With expected goals of{' '}
                <strong className="text-theme-text">
                  {footballResult.homeExpectedGoals.toFixed(2)}
                </strong>{' '}
                for {footballInput.homeTeam} and{' '}
                <strong className="text-theme-text">
                  {footballResult.awayExpectedGoals.toFixed(2)}
                </strong>{' '}
                for {footballInput.awayTeam}, the Poisson model assigns{' '}
                <strong style={{ color: 'var(--accent-primary)' }}>
                  {(footballResult.homeWinProb * 100).toFixed(1)}%
                </strong>{' '}
                to a home win,{' '}
                <strong style={{ color: 'var(--color-warning)' }}>
                  {(footballResult.drawProb * 100).toFixed(1)}%
                </strong>{' '}
                to a draw, and{' '}
                <strong style={{ color: 'var(--color-danger)' }}>
                  {(footballResult.awayWinProb * 100).toFixed(1)}%
                </strong>{' '}
                to an away win—with{' '}
                <strong style={{ color: 'var(--color-success)' }}>
                  {footballResult.mostLikelyScoreline.homeGoals}–
                  {footballResult.mostLikelyScoreline.awayGoals}
                </strong>{' '}
                as the single most probable scoreline.
              </p>
            </div>
          )}
        </div>
      )}

      {/* CRICKET DEMONSTRATION */}
      {selectedSport === 'cricket' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CRICKET_STEPS.map((st, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setHasStarted(true);
                  setStepIndex(idx);
                }}
                className="p-3 rounded-xl border text-left text-xs transition-all"
                style={{
                  backgroundColor:
                    idx === stepIndex
                      ? 'color-mix(in srgb, var(--color-success) 16%, var(--bg-card))'
                      : 'var(--bg-card)',
                  borderColor:
                    idx === stepIndex ? 'var(--color-success)' : 'var(--border-color)',
                }}
              >
                <div className="font-bold text-theme-text">Scenario {idx + 1}</div>
                <div className="text-theme-muted mt-0.5 truncate">
                  {st.state.currentScore}/{st.state.wicketsLost} ({st.state.oversCompleted} ov)
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="sportiq-card p-4">
              <span className="text-xs text-theme-muted">Target / Score</span>
              <p className="text-xl font-bold tabular-nums text-theme-text mt-1">
                {cricketStepData.state.currentScore}/{cricketStepData.state.wicketsLost} (T:{' '}
                {cricketStepData.state.targetScore})
              </p>
            </div>
            <div className="sportiq-card p-4">
              <span className="text-xs text-theme-muted">Runs Remaining</span>
              <p className="text-xl font-bold tabular-nums text-theme-text mt-1">
                {cricketResult.runsRemaining}
              </p>
            </div>
            <div className="sportiq-card p-4">
              <span className="text-xs text-theme-muted">Balls Remaining</span>
              <p className="text-xl font-bold tabular-nums text-theme-text mt-1">
                {cricketResult.ballsRemaining}
              </p>
            </div>
            <div className="sportiq-card p-4">
              <span className="text-xs text-theme-muted">Current Run Rate</span>
              <p className="text-xl font-bold tabular-nums text-theme-text mt-1">
                {cricketResult.currentRunRate.toFixed(2)}
              </p>
            </div>
            <div className="sportiq-card p-4">
              <span className="text-xs text-theme-muted">Required Run Rate</span>
              <p
                className="text-xl font-bold tabular-nums mt-1"
                style={{ color: 'var(--color-warning)' }}
              >
                {cricketResult.requiredRunRate.toFixed(2)}
              </p>
            </div>
            <div className="sportiq-card p-4">
              <span className="text-xs text-theme-muted">Wickets Remaining</span>
              <p className="text-xl font-bold tabular-nums text-theme-text mt-1">
                {cricketResult.wicketsRemaining}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ProbabilityCard
              label={`${cricketStepData.state.battingTeam} (Batting) Win Probability`}
              probability={cricketResult.battingWinProb * 100}
              subtitle="Illustrative logistic chase estimate"
              tone="success"
              highlight={cricketResult.battingWinProb >= cricketResult.bowlingWinProb}
            />
            <ProbabilityCard
              label={`${cricketStepData.state.bowlingTeam} (Bowling) Win Probability`}
              probability={cricketResult.bowlingWinProb * 100}
              subtitle="Defending target probability"
              tone="danger"
              highlight={cricketResult.bowlingWinProb > cricketResult.battingWinProb}
            />
          </div>

          <div className="sportiq-card p-5 space-y-3">
            <ProbabilityBar
              label={`${cricketStepData.state.battingTeam} Win`}
              percentage={cricketResult.battingWinProb * 100}
              tone="success"
            />
            <ProbabilityBar
              label={`${cricketStepData.state.bowlingTeam} Win`}
              percentage={cricketResult.bowlingWinProb * 100}
              tone="danger"
            />
            <p className="text-xs text-theme-muted pt-1">{cricketResult.statusSummary}</p>
          </div>
        </div>
      )}

      {/* BASKETBALL DEMONSTRATION */}
      {selectedSport === 'basketball' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {BASKETBALL_STEPS.map((st, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setHasStarted(true);
                  setStepIndex(idx);
                }}
                className="p-3.5 rounded-xl border text-left text-xs transition-all"
                style={{
                  backgroundColor:
                    idx === stepIndex
                      ? 'color-mix(in srgb, var(--color-warning) 16%, var(--bg-card))'
                      : 'var(--bg-card)',
                  borderColor:
                    idx === stepIndex ? 'var(--color-warning)' : 'var(--border-color)',
                }}
              >
                <div className="font-bold text-theme-text">{st.title}</div>
                <div className="text-theme-muted mt-1">{st.description}</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sportiq-card p-4">
              <span className="text-xs text-theme-muted">Expected Home Score</span>
              <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">
                {basketballResult.expectedHomeScore}
              </p>
            </div>
            <div className="sportiq-card p-4">
              <span className="text-xs text-theme-muted">Expected Away Score</span>
              <p className="text-2xl font-bold tabular-nums text-theme-text mt-1">
                {basketballResult.expectedAwayScore}
              </p>
            </div>
            <div className="sportiq-card p-4">
              <span className="text-xs text-theme-muted">Point Differential</span>
              <p
                className="text-2xl font-bold tabular-nums mt-1"
                style={{ color: 'var(--accent-primary)' }}
              >
                {basketballResult.pointDifferential >= 0 ? '+' : ''}
                {basketballResult.pointDifferential} pts
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ProbabilityCard
              label={`${basketballStepData.input.homeTeam} Win Probability`}
              probability={basketballResult.homeWinProb * 100}
              subtitle={`Home Advantage: ${
                basketballStepData.input.homeAdvantage ? 'ON' : 'OFF'
              }`}
              tone="primary"
              highlight={basketballResult.homeWinProb >= basketballResult.awayWinProb}
            />
            <ProbabilityCard
              label={`${basketballStepData.input.awayTeam} Win Probability`}
              probability={basketballResult.awayWinProb * 100}
              subtitle={`Form: ${basketballStepData.input.awayForm}/10`}
              tone="danger"
              highlight={basketballResult.awayWinProb > basketballResult.homeWinProb}
            />
          </div>

          <div className="sportiq-card p-5 space-y-3">
            <ProbabilityBar
              label={`${basketballStepData.input.homeTeam} Win`}
              percentage={basketballResult.homeWinProb * 100}
              tone="primary"
            />
            <ProbabilityBar
              label={`${basketballStepData.input.awayTeam} Win`}
              percentage={basketballResult.awayWinProb * 100}
              tone="danger"
            />
          </div>
        </div>
      )}
    </div>
  );
};
