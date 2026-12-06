import { clamp, factorial } from './probability';

/**
 * Generates a cryptographically strong uniform float in [0, 1) using Web Crypto
 * when available, falling back to Math.random in constrained runtimes.
 */
export function secureRandomFloat(): number {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    globalThis.crypto.getRandomValues(arr);
    return arr[0] / 4294967296;
  }
  return Math.random();
}

/**
 * Computes Poisson probability mass function:
 * P(X = k) = (lambda^k * e^-lambda) / k!
 */
export function poissonPmf(lambda: number, k: number): number {
  if (k < 0 || !Number.isInteger(k)) return 0;
  const safeLambda = clamp(lambda, 0.0001, 20);
  return (Math.pow(safeLambda, k) * Math.exp(-safeLambda)) / factorial(k);
}

/**
 * Generates an array of Poisson probabilities for k = 0..maxGoals.
 */
export function poissonDistribution(lambda: number, maxGoals = 10): number[] {
  const dist: number[] = [];
  for (let k = 0; k <= maxGoals; k++) {
    dist.push(poissonPmf(lambda, k));
  }
  return dist;
}

/**
 * Samples a single random integer from Poisson(lambda) using Knuth's algorithm.
 */
export function samplePoisson(lambda: number): number {
  const safeLambda = clamp(lambda, 0.01, 15);
  const L = Math.exp(-safeLambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= secureRandomFloat();
  } while (p > L && k < 25);
  return k - 1;
}
