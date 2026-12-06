import { describe, expect, it } from 'vitest';
import { poissonDistribution, poissonPmf, samplePoisson } from '../utils/poisson';
import {
  binomialPmf,
  clamp,
  combination,
  factorial,
  formatPct,
  roundTo,
  sigmoid,
} from '../utils/probability';

describe('Probability & Poisson Core Utilities', () => {
  it('clamps out-of-range and non-finite values safely', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(99, 0, 10)).toBe(10);
    expect(clamp(Number.NaN, 2, 10)).toBe(2);
    expect(clamp(Number.POSITIVE_INFINITY, 2, 10)).toBe(2);
  });

  it('computes sigmoid in (0, 1) without NaN or overflow', () => {
    expect(sigmoid(0)).toBeCloseTo(0.5, 6);
    expect(sigmoid(500)).toBe(1);
    expect(sigmoid(-500)).toBeGreaterThan(0);
    expect(sigmoid(-500)).toBeCloseTo(0, 12);
    expect(sigmoid(Number.POSITIVE_INFINITY)).toBe(1);
    expect(sigmoid(Number.NEGATIVE_INFINITY)).toBe(0);
  });

  it('computes factorials, combinations, and binomial PMF accurately', () => {
    expect(factorial(0)).toBe(1);
    expect(factorial(5)).toBe(120);
    expect(factorial(-2)).toBe(1);
    expect(combination(5, 2)).toBe(10);
    expect(combination(5, 6)).toBe(0);

    // Sum of Binomial(5, p=0.6) over k=0..5 equals 1
    let sum = 0;
    for (let k = 0; k <= 5; k++) {
      sum += binomialPmf(5, k, 0.6);
    }
    expect(sum).toBeCloseTo(1, 6);
  });

  it('computes Poisson PMF and distribution reliably', () => {
    expect(poissonPmf(2, 2)).toBeCloseTo((4 * Math.exp(-2)) / 2, 6);
    expect(poissonPmf(2, -1)).toBe(0);
    expect(poissonPmf(2, 1.5)).toBe(0);

    const dist = poissonDistribution(1.5, 10);
    expect(dist).toHaveLength(11);
    const total = dist.reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(0.999);
    expect(total).toBeLessThanOrEqual(1);

    const sample = samplePoisson(2.0);
    expect(Number.isInteger(sample)).toBe(true);
    expect(sample).toBeGreaterThanOrEqual(0);
  });

  it('formats percentages and rounds consistently', () => {
    expect(formatPct(0.4567, 1)).toBe('45.7%');
    expect(formatPct(-0.2, 1)).toBe('0.0%');
    expect(formatPct(1.5, 1)).toBe('100.0%');
    expect(roundTo(3.14159, 2)).toBe(3.14);
    expect(roundTo(Number.NaN, 2)).toBe(0);
  });
});
