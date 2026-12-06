import React, { useState } from 'react';
import { BookOpen, Calculator } from 'lucide-react';
import { binomialPmf, sigmoid } from '../utils/probability';
import { poissonPmf } from '../utils/poisson';

export const ProbabilityConcepts: React.FC = () => {
  // Interactive mini-widgets for live demonstration
  const [poissonLambda, setPoissonLambda] = useState<number>(1.8);
  const [poissonK, setPoissonK] = useState<number>(2);

  const [binomN, setBinomN] = useState<number>(5);
  const [binomK, setBinomK] = useState<number>(4);
  const [binomP, setBinomP] = useState<number>(0.75);

  const [logisticZ, setLogisticZ] = useState<number>(0.8);

  const poissonVal = poissonPmf(poissonLambda, poissonK);
  const binomVal = binomialPmf(binomN, Math.min(binomK, binomN), binomP);
  const logisticVal = sigmoid(logisticZ);

  const concepts = [
    {
      id: 'A',
      title: 'A. Basic Probability',
      formula: 'P(A) = Favorable Outcomes / Total Possible Outcomes',
      explanation:
        'Measures how likely a single event is when all outcomes in a sample space are equally likely. Values always lie between 0 (impossible) and 1 (certain).',
      example:
        'Sports Example: In a pre-match coin toss, there is 1 favorable outcome (Heads) out of 2 possible outcomes, so P(Heads) = 1 / 2 = 0.50 (50%). Similarly, if a basketball team won 18 of 30 home games, its empirical home win probability is 18 / 30 = 60%.',
    },
    {
      id: 'B',
      title: 'B. Conditional Probability',
      formula: 'P(A | B) = P(A ∩ B) / P(B)',
      explanation:
        'Updates the probability of event A given that event B has already occurred. In live sports analytics, every goal, wicket, or point updates the conditioning event B.',
      example:
        'Sports Example: "What is the probability of a team winning (A) given that it scores the first goal (B)?" If teams that score first win 42% of all matches P(A ∩ B) = 0.42 and a team scores first in 60% of matches P(B) = 0.60, then P(Win | Score First) = 0.42 / 0.60 = 70%.',
    },
    {
      id: 'C',
      title: 'C. Poisson Distribution',
      formula: 'P(X = k) = (λ^k × e^(-λ)) / k!',
      explanation:
        'Models the probability of k discrete events occurring in a fixed interval when events happen independently at average rate λ (Lambda). In football, λ represents Expected Goals (xG).',
      example:
        'Football Application: Given a team has Expected Goals λ = 1.80, the probability of scoring exactly k = 2 goals is (1.8² × e^-1.8) / 2! ≈ 26.8%. Combining both teams’ Poisson distributions produces the full scoreline matrix.',
      interactive: (
        <div className="mt-3 p-3 rounded-xl bg-theme-elevated border border-theme-border space-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2">
              <span className="text-theme-muted">λ (Expected Goals):</span>
              <input
                type="number"
                step={0.1}
                min={0.1}
                max={6}
                value={poissonLambda}
                onChange={(e) => setPoissonLambda(Number(e.target.value) || 0.1)}
                className="sportiq-input w-20 py-1 text-xs tabular-nums"
              />
            </label>
            <label className="flex items-center gap-2">
              <span className="text-theme-muted">Goals (k):</span>
              <input
                type="number"
                min={0}
                max={10}
                value={poissonK}
                onChange={(e) => setPoissonK(Math.max(0, Number(e.target.value) || 0))}
                className="sportiq-input w-16 py-1 text-xs tabular-nums"
              />
            </label>
            <span className="font-bold" style={{ color: 'var(--accent-primary)' }}>
              P(X = {poissonK}) = {(poissonVal * 100).toFixed(2)}%
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 'D',
      title: 'D. Binomial Distribution',
      formula: 'P(X = k) = C(n, k) × p^k × (1 - p)^(n - k)',
      explanation:
        'Gives the probability of achieving exactly k successes in n independent Bernoulli trials, each with success probability p.',
      example:
        'Applications: Penalty shootout kicks (5 kicks, probability p per kick), basketball free throws, or shots on target. With n = 5 penalties and p = 0.75, scoring exactly 4 penalties has probability C(5,4) × 0.75⁴ × 0.25¹ ≈ 39.6%.',
      interactive: (
        <div className="mt-3 p-3 rounded-xl bg-theme-elevated border border-theme-border space-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5">
              <span className="text-theme-muted">n:</span>
              <input
                type="number"
                min={1}
                max={20}
                value={binomN}
                onChange={(e) => setBinomN(Math.max(1, Number(e.target.value) || 1))}
                className="sportiq-input w-16 py-1 text-xs tabular-nums"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span className="text-theme-muted">k:</span>
              <input
                type="number"
                min={0}
                max={binomN}
                value={Math.min(binomK, binomN)}
                onChange={(e) => setBinomK(Math.max(0, Number(e.target.value) || 0))}
                className="sportiq-input w-16 py-1 text-xs tabular-nums"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span className="text-theme-muted">p:</span>
              <input
                type="number"
                min={0}
                max={1}
                step={0.05}
                value={binomP}
                onChange={(e) => setBinomP(Number(e.target.value) || 0)}
                className="sportiq-input w-20 py-1 text-xs tabular-nums"
              />
            </label>
            <span className="font-bold" style={{ color: 'var(--color-success)' }}>
              P(X = {Math.min(binomK, binomN)}) = {(binomVal * 100).toFixed(2)}%
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 'E',
      title: 'E. Monte Carlo Simulation',
      formula: 'P̂(Event) ≈ (Count of Simulated Wins) / (Total Trials N)',
      explanation:
        'Uses repeated random trials under a defined probabilistic model to estimate outcome distributions when exact closed-form solutions are complex.',
      example:
        'Sports Application: Simulating a tournament or match 10,000 times by randomly sampling goals, runs, or points each trial. Higher simulation counts (N) reduce Monte Carlo sampling variance proportional to 1 / √N.',
    },
    {
      id: 'F',
      title: 'F. Expected Value',
      formula: 'E(X) = Σ x · P(x)',
      explanation:
        'The probability-weighted average outcome over the long run. Used heavily in sports decision theory (e.g., going for a 3-point shot vs 2-point shot, or 4th-down aggression).',
      example:
        'Sports Example: A basketball player shoots 38% on 3-pointers and 52% on 2-pointers. E(3pt) = 3 × 0.38 = 1.14 expected points per shot, whereas E(2pt) = 2 × 0.52 = 1.04 expected points per shot.',
    },
    {
      id: 'G',
      title: 'G. Law of Large Numbers',
      formula: 'lim (n → ∞) P(|X̄_n - μ| < ε) = 1',
      explanation:
        'As the number of independent trials increases, the observed experimental frequency tends to converge closer to the true theoretical probability.',
      example:
        'Sports Example: Over 10 free throws, an 80% shooter might hit 60% or 100% due to small-sample variance. Over 1,000 attempts, their experimental percentage stabilizes near 80%.',
    },
    {
      id: 'H',
      title: 'H. Logistic Probability Model',
      formula: 'P = 1 / (1 + e^(-z))',
      explanation:
        'Maps any real-valued linear combination z of sports features (run rate pressure, wickets lost, point differential) smoothly into a valid probability strictly inside (0, 1).',
      example:
        'Sports Application: Used in SportiQ’s T20 Cricket Win Probability and Basketball Match Analyzer to convert match-state scores into winning chances.',
      interactive: (
        <div className="mt-3 p-3 rounded-xl bg-theme-elevated border border-theme-border space-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2">
              <span className="text-theme-muted">Match-state z:</span>
              <input
                type="range"
                min={-5}
                max={5}
                step={0.1}
                value={logisticZ}
                onChange={(e) => setLogisticZ(Number(e.target.value))}
                className="sportiq-slider w-36"
              />
              <span className="font-mono font-bold text-theme-text">{logisticZ.toFixed(1)}</span>
            </label>
            <span className="font-bold" style={{ color: 'var(--color-warning)' }}>
              P = {(logisticVal * 100).toFixed(2)}%
            </span>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-theme-text flex items-center gap-2">
            <BookOpen className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} />
            Probability in Sports
          </h2>
          <p className="text-sm text-theme-muted mt-1">
            Foundational mathematical concepts, formulas, and interactive sports examples.
          </p>
        </div>
        <span className="text-xs px-3 py-1 rounded-full bg-theme-elevated border border-theme-border text-theme-muted inline-flex items-center gap-1.5">
          <Calculator className="w-3.5 h-3.5" />
          8 Core Concepts
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {concepts.map((c) => (
          <div key={c.id} className="sportiq-card p-5 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-theme-text">{c.title}</h3>
              <div
                className="p-3 rounded-xl border font-mono text-xs sm:text-sm font-semibold"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--accent-primary) 10%, var(--bg-main))',
                  borderColor: 'color-mix(in srgb, var(--accent-primary) 35%, var(--border-color))',
                  color: 'var(--accent-secondary)',
                }}
              >
                {c.formula}
              </div>
              <p className="text-sm text-theme-muted leading-relaxed">{c.explanation}</p>
              <div className="p-3 rounded-xl bg-theme-elevated border border-theme-border text-xs sm:text-sm text-theme-text leading-relaxed">
                {c.example}
              </div>
              {c.interactive}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
