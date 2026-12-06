import { describe, expect, it } from 'vitest';
import { SAMPLE_REALITY_MATCHES } from '../data/sampleMatches';
import {
  BASKETBALL_DEMO_SAMPLE,
  CRICKET_DEMO_SAMPLE,
  FOOTBALL_PRESETS,
} from '../data/sampleStatistics';
import { calculateBasketballProbabilities } from '../utils/basketball';
import { evaluatePredictionsVsReality } from '../utils/brierScore';
import {
  calculateCricketChase,
  calculateCricketProjection,
  formatBallsToOvers,
  parseCricketOversToBalls,
} from '../utils/cricket';
import { calculateFootballProbabilities } from '../utils/football';

describe('Sports Mathematical Models', () => {
  it('normalizes Football Poisson 11x11 matrix and outcome probabilities to 1', () => {
    const res = calculateFootballProbabilities(FOOTBALL_PRESETS[0].data);
    expect(res.matrix).toHaveLength(11);
    expect(res.matrix[0]).toHaveLength(11);
    expect(res.homeWinProb + res.drawProb + res.awayWinProb).toBeCloseTo(1, 6);
    expect(res.homeExpectedGoals).toBeGreaterThan(0);
    expect(res.awayExpectedGoals).toBeGreaterThan(0);
    expect(res.mostLikelyScoreline.probability).toBeGreaterThan(0);
  });

  it('increases Football Home Win probability when Home Strength rises', () => {
    const base = calculateFootballProbabilities({
      ...FOOTBALL_PRESETS[0].data,
      homeStrength: 50,
      awayStrength: 70,
    });
    const stronger = calculateFootballProbabilities({
      ...FOOTBALL_PRESETS[0].data,
      homeStrength: 90,
      awayStrength: 70,
    });
    expect(stronger.homeWinProb).toBeGreaterThan(base.homeWinProb);
  });

  it('validates Cricket overs notation strictly (rejects .6 and multi-digit decimals)', () => {
    expect(parseCricketOversToBalls('12.3')).toEqual({ valid: true, balls: 75 });
    expect(parseCricketOversToBalls('0.0')).toEqual({ valid: true, balls: 0 });
    expect(parseCricketOversToBalls('12.6').valid).toBe(false);
    expect(parseCricketOversToBalls('12.34').valid).toBe(false);
    expect(parseCricketOversToBalls('-1.2').valid).toBe(false);
    expect(formatBallsToOvers(75)).toBe('12.3');
  });

  it('handles Cricket boundary states (target reached = 100%, 0 balls or 10 wickets = 0%)', () => {
    const won = calculateCricketChase({
      ...CRICKET_DEMO_SAMPLE,
      currentScore: 180,
    });
    expect(won.isValid).toBe(true);
    expect(won.battingWinProb).toBe(1);
    expect(won.bowlingWinProb).toBe(0);

    const outOfBalls = calculateCricketChase({
      ...CRICKET_DEMO_SAMPLE,
      currentScore: 170,
      oversCompleted: '20.0',
    });
    expect(outOfBalls.isValid).toBe(true);
    expect(outOfBalls.battingWinProb).toBe(0);
    expect(outOfBalls.bowlingWinProb).toBe(1);

    const allOut = calculateCricketChase({
      ...CRICKET_DEMO_SAMPLE,
      currentScore: 150,
      wicketsLost: 10,
    });
    expect(allOut.isValid).toBe(true);
    expect(allOut.battingWinProb).toBe(0);

    const invalidOvers = calculateCricketChase({
      ...CRICKET_DEMO_SAMPLE,
      oversCompleted: '21.0',
    });
    expect(invalidOvers.isValid).toBe(false);
  });

  it('computes Cricket score projection accurately', () => {
    const proj = calculateCricketProjection({
      currentScore: 100,
      oversCompleted: '10.0',
      currentRunRate: 9.5,
      remainingOvers: 10,
      optionalTarget: 210,
    });
    expect(proj.isValid).toBe(true);
    expect(proj.projectedScore).toBe(195);
    expect(proj.requiredRunRate).toBeCloseTo(11.0, 2);
  });

  it('computes Basketball win probabilities summing to 1 and sensitive to home advantage', () => {
    const withHome = calculateBasketballProbabilities(BASKETBALL_DEMO_SAMPLE);
    const noHome = calculateBasketballProbabilities({
      ...BASKETBALL_DEMO_SAMPLE,
      homeAdvantage: false,
    });
    expect(withHome.homeWinProb + withHome.awayWinProb).toBeCloseTo(1, 6);
    expect(withHome.homeWinProb).toBeGreaterThan(noHome.homeWinProb);
  });

  it('computes multiclass Brier Score and calibration bins accurately', () => {
    const summary = evaluatePredictionsVsReality(SAMPLE_REALITY_MATCHES);
    expect(summary.totalMatches).toBe(10);
    expect(summary.correctPredictions).toBe(6);
    expect(summary.accuracyPct).toBeCloseTo(60, 1);
    expect(summary.overallBrierScore).toBeGreaterThan(0);
    expect(summary.overallBrierScore).toBeLessThan(2);
    expect(summary.calibrationBins).toHaveLength(5);
  });
});
