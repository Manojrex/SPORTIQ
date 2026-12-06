import {
  CricketChaseInput,
  CricketChaseResult,
  CricketProjectionInput,
  CricketProjectionResult,
} from '../types/sports';
import { clamp, sigmoid } from './probability';

/**
 * Parses cricket overs notation (e.g., "12.3" = 12 overs + 3 balls = 75 balls).
 * Rejects fractional balls >= 6 or negative inputs.
 */
export function parseCricketOversToBalls(oversInput: string | number): {
  valid: boolean;
  balls: number;
  error?: string;
} {
  const raw = String(oversInput).trim();
  if (!raw) {
    return { valid: false, balls: 0, error: 'Overs value is required.' };
  }
  if (!/^\d+(\.\d+)?$/.test(raw)) {
    return {
      valid: false,
      balls: 0,
      error: 'Use valid cricket overs notation (e.g., 12.3 for 12 overs and 3 balls).',
    };
  }

  const parts = raw.split('.');
  const completedOvers = parseInt(parts[0], 10);
  let ballsInOver = 0;

  if (parts.length === 2) {
    if (parts[1].length > 1) {
      return {
        valid: false,
        balls: 0,
        error: 'Cricket overs decimal must have a single digit (0 to 5 balls, e.g., 12.3).',
      };
    }
    ballsInOver = parseInt(parts[1], 10);
    if (ballsInOver < 0 || ballsInOver > 5) {
      return {
        valid: false,
        balls: 0,
        error: 'Balls in an over must be between 0 and 5 (e.g., 12.5, not 12.6).',
      };
    }
  }

  return { valid: true, balls: completedOvers * 6 + ballsInOver };
}

export function formatBallsToOvers(balls: number): string {
  const safeBalls = Math.max(0, Math.round(balls));
  const overs = Math.floor(safeBalls / 6);
  const rem = safeBalls % 6;
  return `${overs}.${rem}`;
}

/**
 * Logistic win probability core given state variables (used by Cricket Analytics & 3D Lab).
 */
export function computeCricketLogisticProb(params: {
  runsRemaining: number;
  ballsRemaining: number;
  wicketsRemaining: number;
  currentRunRate: number;
  totalOvers?: number;
}): {
  battingWinProb: number;
  bowlingWinProb: number;
  requiredRunRate: number;
  zScore: number;
} {
  const {
    runsRemaining,
    ballsRemaining,
    wicketsRemaining,
    currentRunRate,
    totalOvers = 20,
  } = params;

  if (runsRemaining <= 0) {
    return {
      battingWinProb: 1,
      bowlingWinProb: 0,
      requiredRunRate: 0,
      zScore: 10,
    };
  }

  if (ballsRemaining <= 0 || wicketsRemaining <= 0) {
    return {
      battingWinProb: 0,
      bowlingWinProb: 1,
      requiredRunRate: Infinity,
      zScore: -10,
    };
  }

  const oversRemaining = ballsRemaining / 6;
  const requiredRunRate = runsRemaining / oversRemaining;

  // Impossible threshold guard for extreme RRR (e.g. > 36 RPO with few balls)
  const effectiveParCRR = currentRunRate > 0 ? currentRunRate : 7.5;
  const rrrPressure = (requiredRunRate - 8.5) / 3.2;
  const crrMomentum = (effectiveParCRR - requiredRunRate) / 3.6;
  const wicketFactor = (wicketsRemaining - 5) * 0.38;
  const resourceFraction =
    (ballsRemaining / Math.max(totalOvers * 6, 1)) * 0.55 +
    (wicketsRemaining / 10) * 0.45;
  const resourceTerm = (resourceFraction - 0.45) * 1.4;

  // Combined normalized z-score
  const zScore = clamp(
    0.45 + crrMomentum * 1.15 - rrrPressure * 0.85 + wicketFactor + resourceTerm,
    -8,
    8
  );

  const battingWinProb = clamp(sigmoid(zScore), 0.001, 0.999);
  return {
    battingWinProb,
    bowlingWinProb: 1 - battingWinProb,
    requiredRunRate,
    zScore,
  };
}

export function calculateCricketChase(input: CricketChaseInput): CricketChaseResult {
  const parsedOvers = parseCricketOversToBalls(input.oversCompleted);
  if (!parsedOvers.valid) {
    return emptyCricketError(parsedOvers.error ?? 'Invalid overs.');
  }

  if (!Number.isFinite(input.totalOvers) || input.totalOvers < 1 || input.totalOvers > 50) {
    return emptyCricketError('Total overs must be between 1 and 50.');
  }
  if (!Number.isFinite(input.targetScore) || input.targetScore < 1) {
    return emptyCricketError('Target score must be at least 1.');
  }
  if (!Number.isFinite(input.currentScore) || input.currentScore < 0) {
    return emptyCricketError('Current score cannot be negative.');
  }
  if (!Number.isInteger(input.wicketsLost) || input.wicketsLost < 0 || input.wicketsLost > 10) {
    return emptyCricketError('Wickets lost must be an integer between 0 and 10.');
  }

  const totalBalls = Math.round(input.totalOvers * 6);
  const ballsCompleted = parsedOvers.balls;

  if (ballsCompleted > totalBalls) {
    return emptyCricketError(
      `Overs completed (${input.oversCompleted}) cannot exceed total overs (${input.totalOvers}).`
    );
  }

  const ballsRemaining = totalBalls - ballsCompleted;
  const runsRemaining = Math.max(0, input.targetScore - input.currentScore);
  const wicketsRemaining = 10 - input.wicketsLost;

  const currentRunRate =
    ballsCompleted > 0 ? input.currentScore / (ballsCompleted / 6) : 0;

  let battingWinProb = 0;
  let bowlingWinProb = 1;
  let requiredRunRate = 0;
  let zScore = 0;
  let statusSummary = '';

  if (runsRemaining === 0) {
    battingWinProb = 1;
    bowlingWinProb = 0;
    requiredRunRate = 0;
    zScore = 10;
    statusSummary = `${input.battingTeam} has already reached the target of ${input.targetScore}.`;
  } else if (ballsRemaining === 0 || wicketsRemaining === 0) {
    battingWinProb = 0;
    bowlingWinProb = 1;
    requiredRunRate = ballsRemaining === 0 ? Infinity : runsRemaining / (ballsRemaining / 6);
    zScore = -10;
    statusSummary =
      wicketsRemaining === 0
        ? `All out! ${input.bowlingTeam} defends ${input.targetScore} with ${runsRemaining} runs still needed.`
        : `Innings complete! ${input.bowlingTeam} wins by ${runsRemaining} runs.`;
  } else {
    const res = computeCricketLogisticProb({
      runsRemaining,
      ballsRemaining,
      wicketsRemaining,
      currentRunRate,
      totalOvers: input.totalOvers,
    });
    battingWinProb = res.battingWinProb;
    bowlingWinProb = res.bowlingWinProb;
    requiredRunRate = res.requiredRunRate;
    zScore = res.zScore;
    statusSummary = `${input.battingTeam} needs ${runsRemaining} runs from ${ballsRemaining} balls (${wicketsRemaining} wickets in hand) at ${requiredRunRate.toFixed(2)} RPO.`;
  }

  // Build over-by-over progression trajectory from current state to end of innings
  const progressionData: CricketChaseResult['progressionData'] = [];
  const endOver = Math.ceil(input.totalOvers);
  const pace = currentRunRate > 0 ? currentRunRate : 7.5;

  for (let ov = 0; ov <= endOver; ov++) {
    const bAtOv = Math.min(ov * 6, totalBalls);
    if (bAtOv <= ballsCompleted) {
      const scoreAtOv =
        ballsCompleted > 0 ? Math.round((input.currentScore * bAtOv) / ballsCompleted) : 0;
      const remRuns = Math.max(0, input.targetScore - scoreAtOv);
      const remBalls = totalBalls - bAtOv;
      const estWickets = Math.max(
        1,
        10 - Math.round((input.wicketsLost * bAtOv) / Math.max(ballsCompleted, 1))
      );
      const stepRes = computeCricketLogisticProb({
        runsRemaining: remRuns,
        ballsRemaining: remBalls,
        wicketsRemaining: estWickets,
        currentRunRate: pace,
        totalOvers: input.totalOvers,
      });
      progressionData.push({
        overLabel: `Ov ${ov}`,
        battingProb: Number((stepRes.battingWinProb * 100).toFixed(1)),
        bowlingProb: Number((stepRes.bowlingWinProb * 100).toFixed(1)),
        projectedScore: scoreAtOv,
      });
    } else {
      const extraOvers = (bAtOv - ballsCompleted) / 6;
      const projScore = Math.round(input.currentScore + pace * extraOvers);
      const remRuns = Math.max(0, input.targetScore - projScore);
      const remBalls = totalBalls - bAtOv;
      const stepRes = computeCricketLogisticProb({
        runsRemaining: remRuns,
        ballsRemaining: remBalls,
        wicketsRemaining: Math.max(1, wicketsRemaining - Math.floor(extraOvers / 3)),
        currentRunRate: pace,
        totalOvers: input.totalOvers,
      });
      progressionData.push({
        overLabel: `Ov ${ov}`,
        battingProb: Number((stepRes.battingWinProb * 100).toFixed(1)),
        bowlingProb: Number((stepRes.bowlingWinProb * 100).toFixed(1)),
        projectedScore: projScore,
      });
    }
  }

  return {
    isValid: true,
    runsRemaining,
    ballsCompleted,
    totalBalls,
    ballsRemaining,
    wicketsRemaining,
    currentRunRate,
    requiredRunRate,
    battingWinProb,
    bowlingWinProb,
    zScore,
    statusSummary,
    progressionData,
  };
}

function emptyCricketError(error: string): CricketChaseResult {
  return {
    isValid: false,
    error,
    runsRemaining: 0,
    ballsCompleted: 0,
    totalBalls: 120,
    ballsRemaining: 0,
    wicketsRemaining: 0,
    currentRunRate: 0,
    requiredRunRate: 0,
    battingWinProb: 0,
    bowlingWinProb: 0,
    zScore: 0,
    statusSummary: error,
    progressionData: [],
  };
}

export function calculateCricketProjection(
  input: CricketProjectionInput
): CricketProjectionResult {
  const parsed = parseCricketOversToBalls(input.oversCompleted);
  if (!parsed.valid) {
    return {
      isValid: false,
      error: parsed.error,
      projectedScore: 0,
      currentRunRate: 0,
      requiredRunRate: null,
      chartData: [],
    };
  }

  if (input.currentScore < 0 || input.currentRunRate < 0 || input.remainingOvers < 0) {
    return {
      isValid: false,
      error: 'Score, run rate, and remaining overs cannot be negative.',
      projectedScore: 0,
      currentRunRate: 0,
      requiredRunRate: null,
      chartData: [],
    };
  }

  const projectedScore = Math.round(
    input.currentScore + input.currentRunRate * input.remainingOvers
  );

  const requiredRunRate =
    input.optionalTarget && input.optionalTarget > 0 && input.remainingOvers > 0
      ? Math.max(0, (input.optionalTarget - input.currentScore) / input.remainingOvers)
      : input.optionalTarget && input.optionalTarget <= input.currentScore
      ? 0
      : null;

  const steps = Math.max(1, Math.ceil(input.remainingOvers));
  const baseOver = Math.floor(parsed.balls / 6);
  const chartData: CricketProjectionResult['chartData'] = [];

  for (let i = 0; i <= steps; i++) {
    const ov = Math.min(i, input.remainingOvers);
    chartData.push({
      over: `Ov ${baseOver + i}`,
      projected: Math.round(input.currentScore + input.currentRunRate * ov),
      optimistic: Math.round(input.currentScore + (input.currentRunRate + 2.0) * ov),
      conservative: Math.round(
        input.currentScore + Math.max(0, input.currentRunRate - 1.5) * ov
      ),
      target: input.optionalTarget && input.optionalTarget > 0 ? input.optionalTarget : undefined,
    });
  }

  return {
    isValid: true,
    projectedScore,
    currentRunRate: input.currentRunRate,
    requiredRunRate,
    chartData,
  };
}
