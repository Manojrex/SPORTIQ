import { describe, expect, it } from 'vitest';
import {
  MAX_SIMULATION_TRIALS,
  runMonteCarloMatchSimulation,
  simulateCoinTosses,
  simulateFreeThrows,
  simulatePenaltyShootouts,
} from '../utils/monteCarlo';

describe('Monte Carlo & Stochastic Simulators', () => {
  it('simulates Coin Tosses respecting trial count and convergence series', () => {
    const res = simulateCoinTosses(1000);
    expect(res.tosses).toBe(1000);
    expect(res.heads + res.tails).toBe(1000);
    expect(res.expHeadsProb + res.expTailsProb).toBeCloseTo(1, 6);
    expect(res.convergenceSeries.length).toBeGreaterThan(10);
  });

  it('caps excessive simulation requests to MAX_SIMULATION_TRIALS for UI DoS protection', () => {
    const res = simulateCoinTosses(9999999);
    expect(res.tosses).toBe(MAX_SIMULATION_TRIALS);
  });

  it('simulates Penalty Shootouts with 5-kick sample log and accurate totals', () => {
    const res = simulatePenaltyShootouts(80, 70, 500);
    expect(res.shootouts).toBe(500);
    expect(res.teamAWins + res.teamBWins + res.draws).toBe(500);
    expect(res.sampleShootout).toHaveLength(5);
  });

  it('simulates Basketball Free Throws within valid percentage bounds', () => {
    const res = simulateFreeThrows(85, 250);
    expect(res.attempts).toBe(250);
    expect(res.made + res.missed).toBe(250);
    expect(res.theoreticalRatePct).toBe(85);
    expect(res.experimentalRatePct).toBeGreaterThanOrEqual(0);
    expect(res.experimentalRatePct).toBeLessThanOrEqual(100);
  });

  it('runs Monte Carlo Match Simulator across Football, Cricket, and Basketball', () => {
    const fb = runMonteCarloMatchSimulation('Football', 85, 60, 1000);
    expect(fb.teamAWins + fb.teamBWins + fb.draws).toBe(1000);

    const cr = runMonteCarloMatchSimulation('Cricket', 75, 70, 1000);
    expect(cr.teamAWins + cr.teamBWins + cr.draws).toBe(1000);

    const bb = runMonteCarloMatchSimulation('Basketball', 80, 70, 1000);
    expect(bb.teamAWins + bb.teamBWins + bb.draws).toBe(1000);
  });
});
