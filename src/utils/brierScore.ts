import { MatchRealityRecord } from '../types/sports';

export interface MatchEvaluationRow extends MatchRealityRecord {
  predictedOutcome: 'Home Win' | 'Draw' | 'Away Win';
  maxPredictedProb: number;
  isCorrect: boolean;
  brierScore: number;
}

export interface CalibrationBin {
  rangeLabel: string;
  midpoint: number;
  avgPredictedPct: number;
  actualFrequencyPct: number;
  count: number;
}

export interface BrierEvaluationSummary {
  rows: MatchEvaluationRow[];
  totalMatches: number;
  correctPredictions: number;
  accuracyPct: number;
  avgPredictedProbPct: number;
  overallBrierScore: number;
  calibrationBins: CalibrationBin[];
}

/**
 * Evaluates a set of 3-way football match predictions using multiclass Brier Score:
 * BS = (1/N) * sum_{i=1..N} sum_{c in {H,D,A}} (p_ic - o_ic)^2
 * Range is [0, 2], where 0 is perfect deterministic prediction and ~0.667 is uniform 1/3 guessing.
 */
export function evaluatePredictionsVsReality(
  matches: MatchRealityRecord[]
): BrierEvaluationSummary {
  const rows: MatchEvaluationRow[] = matches.map((m) => {
    const oHome = m.actualResult === 'Home Win' ? 1 : 0;
    const oDraw = m.actualResult === 'Draw' ? 1 : 0;
    const oAway = m.actualResult === 'Away Win' ? 1 : 0;

    const brierScore =
      Math.pow(m.predictedHome - oHome, 2) +
      Math.pow(m.predictedDraw - oDraw, 2) +
      Math.pow(m.predictedAway - oAway, 2);

    let predictedOutcome: 'Home Win' | 'Draw' | 'Away Win' = 'Home Win';
    let maxPredictedProb = m.predictedHome;
    if (m.predictedDraw > maxPredictedProb) {
      predictedOutcome = 'Draw';
      maxPredictedProb = m.predictedDraw;
    }
    if (m.predictedAway > maxPredictedProb) {
      predictedOutcome = 'Away Win';
      maxPredictedProb = m.predictedAway;
    }

    return {
      ...m,
      predictedOutcome,
      maxPredictedProb,
      isCorrect: predictedOutcome === m.actualResult,
      brierScore,
    };
  });

  const totalMatches = rows.length || 1;
  const correctPredictions = rows.filter((r) => r.isCorrect).length;
  const accuracyPct = (correctPredictions / totalMatches) * 100;
  const avgPredictedProbPct =
    (rows.reduce((acc, r) => acc + r.maxPredictedProb, 0) / totalMatches) * 100;
  const overallBrierScore =
    rows.reduce((acc, r) => acc + r.brierScore, 0) / totalMatches;

  // Calibration across all 3N outcome probability-indicator pairs
  const bins = [
    { label: '0-20%', min: 0, max: 0.2, midpoint: 10 },
    { label: '20-40%', min: 0.2, max: 0.4, midpoint: 30 },
    { label: '40-60%', min: 0.4, max: 0.6, midpoint: 50 },
    { label: '60-80%', min: 0.6, max: 0.8, midpoint: 70 },
    { label: '80-100%', min: 0.8, max: 1.01, midpoint: 90 },
  ];

  const pairs: Array<{ p: number; o: number }> = [];
  matches.forEach((m) => {
    pairs.push({ p: m.predictedHome, o: m.actualResult === 'Home Win' ? 1 : 0 });
    pairs.push({ p: m.predictedDraw, o: m.actualResult === 'Draw' ? 1 : 0 });
    pairs.push({ p: m.predictedAway, o: m.actualResult === 'Away Win' ? 1 : 0 });
  });

  const calibrationBins: CalibrationBin[] = bins.map((bin) => {
    const items = pairs.filter((item) => item.p >= bin.min && item.p < bin.max);
    if (items.length === 0) {
      return {
        rangeLabel: bin.label,
        midpoint: bin.midpoint,
        avgPredictedPct: bin.midpoint,
        actualFrequencyPct: 0,
        count: 0,
      };
    }
    const avgPred =
      (items.reduce((acc, x) => acc + x.p, 0) / items.length) * 100;
    const actualFreq =
      (items.reduce((acc, x) => acc + x.o, 0) / items.length) * 100;

    return {
      rangeLabel: bin.label,
      midpoint: bin.midpoint,
      avgPredictedPct: Number(avgPred.toFixed(1)),
      actualFrequencyPct: Number(actualFreq.toFixed(1)),
      count: items.length,
    };
  });

  return {
    rows,
    totalMatches: matches.length,
    correctPredictions,
    accuracyPct,
    avgPredictedProbPct,
    overallBrierScore,
    calibrationBins,
  };
}
