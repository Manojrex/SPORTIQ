import { BasketballInput, BasketballResult } from '../types/sports';
import { clamp, sigmoid } from './probability';

/**
 * Simplified educational basketball probability model:
 * - Expected Home Score = 0.55 * HomeAvgPoints + 0.45 * AwayDefenseRating + FormAdj + HomeAdv
 * - Expected Away Score = 0.55 * AwayAvgPoints + 0.45 * HomeDefenseRating + FormAdj
 * - Win probability via logistic function: P = 1 / (1 + e^(-z))
 *   where z = pointDifferential / 7.5
 */
export function calculateBasketballProbabilities(
  input: BasketballInput
): BasketballResult {
  const homeAvg = clamp(input.homeAvgPoints, 60, 150);
  const awayAvg = clamp(input.awayAvgPoints, 60, 150);
  const homeDef = clamp(input.homeDefenseRating, 70, 140);
  const awayDef = clamp(input.awayDefenseRating, 70, 140);
  const homeForm = clamp(input.homeForm, 1, 10);
  const awayForm = clamp(input.awayForm, 1, 10);

  const homeFormAdj = (homeForm - 5.5) * 0.9;
  const awayFormAdj = (awayForm - 5.5) * 0.9;
  const homeCourtBonus = input.homeAdvantage ? 3.2 : 0;

  const expectedHomeScore =
    0.55 * homeAvg + 0.45 * awayDef + homeFormAdj + homeCourtBonus;
  const expectedAwayScore = 0.55 * awayAvg + 0.45 * homeDef + awayFormAdj;

  const pointDifferential = expectedHomeScore - expectedAwayScore;
  const zScore = clamp(pointDifferential / 7.5, -8, 8);
  const homeWinProb = clamp(sigmoid(zScore), 0.001, 0.999);

  return {
    expectedHomeScore: Number(expectedHomeScore.toFixed(1)),
    expectedAwayScore: Number(expectedAwayScore.toFixed(1)),
    pointDifferential: Number(pointDifferential.toFixed(1)),
    homeWinProb,
    awayWinProb: 1 - homeWinProb,
    zScore,
  };
}
