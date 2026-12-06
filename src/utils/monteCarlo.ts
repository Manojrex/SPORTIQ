import { SportType } from '../types/sports';
import { calculateBasketballProbabilities } from './basketball';
import { computeCricketLogisticProb } from './cricket';
import { calculateExpectedGoals } from './football';
import { samplePoisson, secureRandomFloat } from './poisson';
import { clamp } from './probability';

export const MAX_SIMULATION_TRIALS = 100000;

function sanitizeTrialCount(requested: number, fallback = 1000): number {
  if (!Number.isFinite(requested)) return fallback;
  return Math.floor(clamp(requested, 1, MAX_SIMULATION_TRIALS));
}

export interface CoinTossSimResult {
  tosses: number;
  heads: number;
  tails: number;
  expHeadsProb: number;
  expTailsProb: number;
  convergenceSeries: Array<{
    trial: number;
    experimentalHeadsPct: number;
    theoreticalPct: number;
  }>;
}

export function simulateCoinTosses(tosses: number): CoinTossSimResult {
  const safeTosses = sanitizeTrialCount(tosses, 1000);
  let heads = 0;
  let tails = 0;
  const step = Math.max(1, Math.floor(safeTosses / 50));
  const convergenceSeries: CoinTossSimResult['convergenceSeries'] = [];

  for (let i = 1; i <= safeTosses; i++) {
    if (secureRandomFloat() < 0.5) {
      heads++;
    } else {
      tails++;
    }
    if (i % step === 0 || i === safeTosses) {
      convergenceSeries.push({
        trial: i,
        experimentalHeadsPct: Number(((heads / i) * 100).toFixed(2)),
        theoreticalPct: 50,
      });
    }
  }

  return {
    tosses: safeTosses,
    heads,
    tails,
    expHeadsProb: heads / safeTosses,
    expTailsProb: tails / safeTosses,
    convergenceSeries,
  };
}

export interface PenaltyKickDetail {
  round: number;
  teamAScored: boolean;
  teamBScored: boolean;
}

export interface PenaltyShootoutResult {
  shootouts: number;
  teamAWins: number;
  teamBWins: number;
  draws: number;
  teamAWinPct: number;
  teamBWinPct: number;
  drawPct: number;
  sampleShootout: PenaltyKickDetail[];
}

export function simulatePenaltyShootouts(
  teamARatePct: number,
  teamBRatePct: number,
  shootouts: number
): PenaltyShootoutResult {
  const safeShootouts = sanitizeTrialCount(shootouts, 500);
  const pA = clamp(teamARatePct / 100, 0, 1);
  const pB = clamp(teamBRatePct / 100, 0, 1);

  let teamAWins = 0;
  let teamBWins = 0;
  let draws = 0;
  let sampleShootout: PenaltyKickDetail[] = [];

  for (let s = 0; s < safeShootouts; s++) {
    let scoreA = 0;
    let scoreB = 0;
    const kicks: PenaltyKickDetail[] = [];

    for (let r = 1; r <= 5; r++) {
      const aHit = secureRandomFloat() < pA;
      const bHit = secureRandomFloat() < pB;
      if (aHit) scoreA++;
      if (bHit) scoreB++;
      if (s === 0) {
        kicks.push({ round: r, teamAScored: aHit, teamBScored: bHit });
      }
    }

    if (s === 0) sampleShootout = kicks;
    if (scoreA > scoreB) teamAWins++;
    else if (scoreB > scoreA) teamBWins++;
    else draws++;
  }

  return {
    shootouts: safeShootouts,
    teamAWins,
    teamBWins,
    draws,
    teamAWinPct: (teamAWins / safeShootouts) * 100,
    teamBWinPct: (teamBWins / safeShootouts) * 100,
    drawPct: (draws / safeShootouts) * 100,
    sampleShootout,
  };
}

export interface FreeThrowSimResult {
  attempts: number;
  made: number;
  missed: number;
  experimentalRatePct: number;
  theoreticalRatePct: number;
  progression: Array<{
    attempt: number;
    experimentalPct: number;
    theoreticalPct: number;
  }>;
}

export function simulateFreeThrows(
  successRatePct: number,
  attempts: number
): FreeThrowSimResult {
  const safeAttempts = sanitizeTrialCount(attempts, 100);
  const safeRate = clamp(successRatePct, 0, 100);
  const p = safeRate / 100;
  let made = 0;
  const step = Math.max(1, Math.floor(safeAttempts / 40));
  const progression: FreeThrowSimResult['progression'] = [];

  for (let i = 1; i <= safeAttempts; i++) {
    if (secureRandomFloat() < p) made++;
    if (i % step === 0 || i === safeAttempts) {
      progression.push({
        attempt: i,
        experimentalPct: Number(((made / i) * 100).toFixed(2)),
        theoreticalPct: safeRate,
      });
    }
  }

  return {
    attempts: safeAttempts,
    made,
    missed: safeAttempts - made,
    experimentalRatePct: (made / safeAttempts) * 100,
    theoreticalRatePct: safeRate,
    progression,
  };
}

export interface MonteCarloMatchResult {
  sport: SportType;
  simulations: number;
  teamAWins: number;
  teamBWins: number;
  draws: number;
  teamAWinPct: number;
  teamBWinPct: number;
  drawPct: number;
  avgScoreA: number;
  avgScoreB: number;
}

function sampleStandardNormal(): number {
  const u1 = Math.max(1e-7, secureRandomFloat());
  const u2 = secureRandomFloat();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function runMonteCarloMatchSimulation(
  sport: SportType,
  teamAStrength: number,
  teamBStrength: number,
  simulations: number
): MonteCarloMatchResult {
  const safeSimulations = sanitizeTrialCount(simulations, 5000);
  const safeStrengthA = clamp(teamAStrength, 1, 100);
  const safeStrengthB = clamp(teamBStrength, 1, 100);

  let teamAWins = 0;
  let teamBWins = 0;
  let draws = 0;
  let totalScoreA = 0;
  let totalScoreB = 0;

  if (sport === 'Football') {
    const { homeExpectedGoals, awayExpectedGoals } = calculateExpectedGoals({
      homeTeam: 'Team A',
      awayTeam: 'Team B',
      homeStrength: safeStrengthA,
      awayStrength: safeStrengthB,
      homeForm: 6,
      awayForm: 6,
      homeAvgGoals: 1.55,
      awayAvgGoals: 1.45,
      homeDefense: Math.max(1, Math.round(safeStrengthA / 12)),
      awayDefense: Math.max(1, Math.round(safeStrengthB / 12)),
      homeAdvantage: true,
    });

    for (let i = 0; i < safeSimulations; i++) {
      const gA = samplePoisson(homeExpectedGoals);
      const gB = samplePoisson(awayExpectedGoals);
      totalScoreA += gA;
      totalScoreB += gB;
      if (gA > gB) teamAWins++;
      else if (gB > gA) teamBWins++;
      else draws++;
    }
  } else if (sport === 'Cricket') {
    const target = Math.round(145 + (safeStrengthB - 50) * 0.65);
    const baseBallsRemaining = 48;
    const runsLeftMean = Math.max(20, Math.round(target * 0.42 - (safeStrengthA - 50) * 0.45));
    const chaseRes = computeCricketLogisticProb({
      runsRemaining: runsLeftMean,
      ballsRemaining: baseBallsRemaining,
      wicketsRemaining: clamp(Math.round(5 + (safeStrengthA - safeStrengthB) / 20), 2, 9),
      currentRunRate: 8.2 + (safeStrengthA - 50) * 0.04,
      totalOvers: 20,
    });

    for (let i = 0; i < safeSimulations; i++) {
      const simTarget = Math.max(100, Math.round(target + sampleStandardNormal() * 14));
      const chaseMean = simTarget + (chaseRes.battingWinProb - 0.5) * 28;
      const simChase = Math.max(85, Math.round(chaseMean + sampleStandardNormal() * 16));
      totalScoreA += simChase;
      totalScoreB += simTarget;
      if (simChase > simTarget) teamAWins++;
      else if (simTarget > simChase) teamBWins++;
      else draws++;
    }
  } else {
    const bball = calculateBasketballProbabilities({
      homeTeam: 'Team A',
      awayTeam: 'Team B',
      homeAvgPoints: 105 + (safeStrengthA - 50) * 0.25,
      awayAvgPoints: 105 + (safeStrengthB - 50) * 0.25,
      homeDefenseRating: 112 - (safeStrengthA - 50) * 0.2,
      awayDefenseRating: 112 - (safeStrengthB - 50) * 0.2,
      homeForm: 6,
      awayForm: 6,
      homeAdvantage: true,
    });

    for (let i = 0; i < safeSimulations; i++) {
      let sA = Math.round(bball.expectedHomeScore + sampleStandardNormal() * 9.5);
      let sB = Math.round(bball.expectedAwayScore + sampleStandardNormal() * 9.5);
      let ot = 0;
      while (sA === sB && ot < 10) {
        sA += Math.round(10 + sampleStandardNormal() * 3);
        sB += Math.round(10 + sampleStandardNormal() * 3);
        ot++;
      }
      totalScoreA += sA;
      totalScoreB += sB;
      if (sA > sB) teamAWins++;
      else if (sB > sA) teamBWins++;
      else draws++;
    }
  }

  return {
    sport,
    simulations: safeSimulations,
    teamAWins,
    teamBWins,
    draws,
    teamAWinPct: (teamAWins / safeSimulations) * 100,
    teamBWinPct: (teamBWins / safeSimulations) * 100,
    drawPct: (draws / safeSimulations) * 100,
    avgScoreA: totalScoreA / safeSimulations,
    avgScoreB: totalScoreB / safeSimulations,
  };
}
