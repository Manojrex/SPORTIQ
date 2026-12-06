export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

export function sigmoid(z: number): number {
  if (!Number.isFinite(z)) return z > 0 ? 1 : 0;
  if (z >= 0) {
    const expNeg = Math.exp(-z);
    return 1 / (1 + expNeg);
  }
  const expPos = Math.exp(z);
  return expPos / (1 + expPos);
}

export function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

export function combination(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  const kEff = Math.min(k, n - k);
  let res = 1;
  for (let i = 1; i <= kEff; i++) {
    res = (res * (n - kEff + i)) / i;
  }
  return res;
}

export function binomialPmf(n: number, k: number, p: number): number {
  const safeP = clamp(p, 0, 1);
  return combination(n, k) * Math.pow(safeP, k) * Math.pow(1 - safeP, n - k);
}

export function formatPct(prob: number, decimals = 1): string {
  const pct = clamp(prob, 0, 1) * 100;
  return `${pct.toFixed(decimals)}%`;
}

export function roundTo(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}
