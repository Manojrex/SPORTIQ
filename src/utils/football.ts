import {
  FootballInput,
  FootballPredictionResult,
  ScorelineCell,
} from '../types/sports';
import { poissonDistribution } from './poisson';
import { clamp } from './probability';

const MAX_GOALS = 10;

/**
 * Documented & normalized Football Expected Goals model:
 *
 * Home Expected Goals =
 *   Home Average Goals
 *   * Home Attack Adjustment      (0.55 + 0.90 * (homeStrength / 100))
 *   * Away Defense Adjustment     (1.32 - 0.064 * awayDefense)
 *   * Home Advantage Adjustment   (1.14 if homeAdvantage else 1.0)
 *   * Recent Form Adjustment      (0.84 + 0.032 * homeForm)
 *
 * Away Expected Goals =
 *   Away Average Goals
 *   * Away Attack Adjustment      (0.55 + 0.90 * (awayStrength / 100))
 *   * Home Defense Adjustment     (1.32 - 0.064 * homeDefense)
 *   * Recent Form Adjustment      (0.84 + 0.032 * awayForm)
 *
 * Expected goals are clamped to [0.15, 5.5] for numerical stability.
 */
export function calculateExpectedGoals(input: FootballInput): {
  homeExpectedGoals: number;
  awayExpectedGoals: number;
} {
  const homeAvg = clamp(input.homeAvgGoals, 0.1, 5);
  const awayAvg = clamp(input.awayAvgGoals, 0.1, 5);
  const homeStr = clamp(input.homeStrength, 1, 100);
  const awayStr = clamp(input.awayStrength, 1, 100);
  const homeDef = clamp(input.homeDefense, 1, 10);
  const awayDef = clamp(input.awayDefense, 1, 10);
  const homeForm = clamp(input.homeForm, 1, 10);
  const awayForm = clamp(input.awayForm, 1, 10);

  // Relative strength multiplier centered near 1.0 at strength = 50
  const homeAttackAdj = 0.55 + 0.9 * (homeStr / 100);
  const awayAttackAdj = 0.55 + 0.9 * (awayStr / 100);

  // Higher opponent defense (1..10) suppresses expected goals; 5 -> 1.00
  const awayDefenseAdj = 1.32 - 0.064 * awayDef;
  const homeDefenseAdj = 1.32 - 0.064 * homeDef;

  // Recent form (1..10) centered at 5 -> 1.00
  const homeFormAdj = 0.84 + 0.032 * homeForm;
  const awayFormAdj = 0.84 + 0.032 * awayForm;

  const homeAdvantageAdj = input.homeAdvantage ? 1.14 : 1.0;

  const rawHomeLambda =
    homeAvg * homeAttackAdj * awayDefenseAdj * homeAdvantageAdj * homeFormAdj;
  const rawAwayLambda =
    awayAvg * awayAttackAdj * homeDefenseAdj * awayFormAdj;

  return {
    homeExpectedGoals: clamp(rawHomeLambda, 0.15, 5.5),
    awayExpectedGoals: clamp(rawAwayLambda, 0.15, 5.5),
  };
}

export function calculateFootballProbabilities(
  input: FootballInput
): FootballPredictionResult {
  const { homeExpectedGoals, awayExpectedGoals } = calculateExpectedGoals(input);

  const homeDist = poissonDistribution(homeExpectedGoals, MAX_GOALS);
  const awayDist = poissonDistribution(awayExpectedGoals, MAX_GOALS);

  const rawMatrix: ScorelineCell[][] = [];
  let totalMass = 0;

  for (let h = 0; h <= MAX_GOALS; h++) {
    const row: ScorelineCell[] = [];
    for (let a = 0; a <= MAX_GOALS; a++) {
      const p = homeDist[h] * awayDist[a];
      totalMass += p;
      row.push({ homeGoals: h, awayGoals: a, probability: p });
    }
    rawMatrix.push(row);
  }

  const normFactor = totalMass > 0 ? 1 / totalMass : 1;

  let homeWinProb = 0;
  let drawProb = 0;
  let awayWinProb = 0;
  let mostLikelyScoreline = { homeGoals: 0, awayGoals: 0, probability: 0 };

  const matrix: ScorelineCell[][] = rawMatrix.map((row) =>
    row.map((cell) => {
      const prob = cell.probability * normFactor;
      if (cell.homeGoals > cell.awayGoals) homeWinProb += prob;
      else if (cell.homeGoals === cell.awayGoals) drawProb += prob;
      else awayWinProb += prob;

      if (prob > mostLikelyScoreline.probability) {
        mostLikelyScoreline = {
          homeGoals: cell.homeGoals,
          awayGoals: cell.awayGoals,
          probability: prob,
        };
      }
      return { ...cell, probability: prob };
    })
  );

  // Normalize goal marginals over 0..10
  const homeSum = homeDist.reduce((acc, v) => acc + v, 0) || 1;
  const awaySum = awayDist.reduce((acc, v) => acc + v, 0) || 1;

  const goalDistribution = Array.from({ length: 8 }, (_, g) => ({
    goals: g,
    homeProb: Number(((homeDist[g] / homeSum) * 100).toFixed(2)),
    awayProb: Number(((awayDist[g] / awaySum) * 100).toFixed(2)),
  }));

  return {
    homeExpectedGoals,
    awayExpectedGoals,
    homeWinProb,
    drawProb,
    awayWinProb,
    mostLikelyScoreline,
    matrix,
    goalDistribution,
  };
}
