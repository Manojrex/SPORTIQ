export type ThemeId =
  | 'midnight-blue'
  | 'emerald-arena'
  | 'purple-vision'
  | 'light-arena'
  | 'crimson-pro';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  description: string;
  isLight: boolean;
  colors: {
    background: string;
    sidebar: string;
    card: string;
    elevated: string;
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    danger: string;
    textPrimary: string;
    textSecondary: string;
    border: string;
    shadow: string;
  };
}

export type SportType = 'Football' | 'Cricket' | 'Basketball';

export interface FootballInput {
  homeTeam: string;
  awayTeam: string;
  homeStrength: number; // 1 - 100
  awayStrength: number; // 1 - 100
  homeForm: number; // 1 - 10
  awayForm: number; // 1 - 10
  homeAvgGoals: number; // 0 - 5
  awayAvgGoals: number; // 0 - 5
  homeDefense: number; // 1 - 10
  awayDefense: number; // 1 - 10
  homeAdvantage: boolean;
}

export interface ScorelineCell {
  homeGoals: number;
  awayGoals: number;
  probability: number; // 0 - 1
}

export interface FootballPredictionResult {
  homeExpectedGoals: number;
  awayExpectedGoals: number;
  homeWinProb: number; // 0 - 1
  drawProb: number; // 0 - 1
  awayWinProb: number; // 0 - 1
  mostLikelyScoreline: {
    homeGoals: number;
    awayGoals: number;
    probability: number;
  };
  matrix: ScorelineCell[][]; // [homeGoals][awayGoals], 0..10
  goalDistribution: Array<{
    goals: number;
    homeProb: number; // percentage 0-100
    awayProb: number; // percentage 0-100
  }>;
}

export interface CricketChaseInput {
  battingTeam: string;
  bowlingTeam: string;
  targetScore: number;
  currentScore: number;
  oversCompleted: string | number; // e.g., "12.3"
  totalOvers: number; // e.g., 20
  wicketsLost: number; // 0 - 10
}

export interface CricketChaseResult {
  isValid: boolean;
  error?: string;
  runsRemaining: number;
  ballsCompleted: number;
  totalBalls: number;
  ballsRemaining: number;
  wicketsRemaining: number;
  currentRunRate: number;
  requiredRunRate: number;
  battingWinProb: number; // 0 - 1
  bowlingWinProb: number; // 0 - 1
  zScore: number;
  statusSummary: string;
  progressionData: Array<{
    overLabel: string;
    battingProb: number;
    bowlingProb: number;
    projectedScore: number;
  }>;
}

export interface CricketProjectionInput {
  currentScore: number;
  oversCompleted: string | number;
  currentRunRate: number;
  remainingOvers: number;
  optionalTarget?: number;
}

export interface CricketProjectionResult {
  isValid: boolean;
  error?: string;
  projectedScore: number;
  currentRunRate: number;
  requiredRunRate: number | null;
  chartData: Array<{
    over: string;
    projected: number;
    optimistic: number;
    conservative: number;
    target?: number;
  }>;
}

export interface BasketballInput {
  homeTeam: string;
  awayTeam: string;
  homeAvgPoints: number;
  awayAvgPoints: number;
  homeDefenseRating: number; // points allowed per game or 70-130
  awayDefenseRating: number;
  homeForm: number; // 1 - 10
  awayForm: number; // 1 - 10
  homeAdvantage: boolean;
}

export interface BasketballResult {
  expectedHomeScore: number;
  expectedAwayScore: number;
  pointDifferential: number; // home - away
  homeWinProb: number; // 0 - 1
  awayWinProb: number; // 0 - 1
  zScore: number;
}

export interface SampleAnalysisRecord {
  id: string;
  match: string;
  sport: SportType;
  predictedOutcome: string;
  probability: number;
  analysisDate: string;
}

export interface MatchRealityRecord {
  id: string;
  matchName: string;
  league: string;
  predictedHome: number; // 0-1
  predictedDraw: number; // 0-1
  predictedAway: number; // 0-1
  actualResult: 'Home Win' | 'Draw' | 'Away Win';
  actualScore: string;
}

export interface FootballPlayerSample {
  id: string;
  name: string;
  team: string;
  position: string;
  matches: number;
  goals: number;
  assists: number;
  shots: number;
  shotsOnTarget: number;
  passAccuracy: number; // %
  goalsPerMatch: number;
}

export interface CricketPlayerSample {
  id: string;
  name: string;
  team: string;
  role: string;
  matches: number;
  runs: number;
  battingAverage: number;
  strikeRate: number;
  wickets: number;
  economyRate: number;
}

export interface BasketballPlayerSample {
  id: string;
  name: string;
  team: string;
  position: string;
  games: number;
  points: number;
  rebounds: number;
  assists: number;
  fgPercentage: number;
  ftPercentage: number;
}
