export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((acc, v) => acc + v, 0) / values.length;
}

export function standardDeviation(values: number[]): number {
  if (values.length <= 1) return 0;
  const avg = mean(values);
  const variance =
    values.reduce((acc, v) => acc + Math.pow(v - avg, 2), 0) / values.length;
  return Math.sqrt(variance);
}

export function shotConversionRate(goals: number, shots: number): number {
  if (shots <= 0) return 0;
  return (goals / shots) * 100;
}

export function cricketAllRoundIndex(
  battingAverage: number,
  strikeRate: number,
  wickets: number,
  economyRate: number
): number {
  const battingScore = battingAverage * 0.9 + strikeRate * 0.35;
  const bowlingScore = wickets * 1.4 + Math.max(0, (10 - economyRate) * 6);
  return Math.round(battingScore + bowlingScore);
}

export function basketballEfficiencyIndex(
  points: number,
  rebounds: number,
  assists: number,
  fgPct: number,
  ftPct: number
): number {
  return Number(
    (points * 1.0 + rebounds * 1.2 + assists * 1.5 + (fgPct + ftPct) * 0.15).toFixed(1)
  );
}
