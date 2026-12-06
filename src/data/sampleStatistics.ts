import { BasketballInput, CricketChaseInput, FootballInput, SampleAnalysisRecord } from '../types/sports';

export const OVERVIEW_STAT_CARDS = [
  {
    id: 'matches-analyzed',
    title: 'Matches Analyzed',
    value: 1250,
    decimals: 0,
    suffix: '',
    subtitle: 'Sample demonstration dataset',
    badge: 'Sample Data',
  },
  {
    id: 'avg-home-win',
    title: 'Average Home Win Probability',
    value: 54.8,
    decimals: 1,
    suffix: '%',
    subtitle: 'Sample statistical result',
    badge: 'Sample Result',
  },
  {
    id: 'highest-prob',
    title: 'Highest Estimated Outcome Probability',
    value: 91.2,
    decimals: 1,
    suffix: '%',
    subtitle: 'Sample demonstration result',
    badge: 'Sample Result',
  },
  {
    id: 'prob-models',
    title: 'Probability Models',
    value: 5,
    decimals: 0,
    suffix: '',
    subtitle: 'Statistical models available',
    badge: 'Active Models',
  },
];

export const FEATURED_MATCH_SAMPLE = {
  homeTeam: 'Manchester City',
  homeInitials: 'MC',
  awayTeam: 'Liverpool',
  awayInitials: 'LIV',
  league: 'Premier Analytics Showcase (Sample)',
  homeWinProb: 46,
  drawProb: 27,
  awayWinProb: 27,
  note: 'Illustrative demonstration values for academic presentation.',
};

export const OVERVIEW_PROBABILITY_DISTRIBUTION = [
  { outcome: 'Home Win', probability: 54, label: '54%' },
  { outcome: 'Draw', probability: 25, label: '25%' },
  { outcome: 'Away Win', probability: 21, label: '21%' },
];

export const RECENT_ANALYSIS_RECORDS: SampleAnalysisRecord[] = [
  {
    id: 'ra-1',
    match: 'Manchester City vs Liverpool',
    sport: 'Football',
    predictedOutcome: 'Manchester City Win',
    probability: 46.0,
    analysisDate: '2025-02-14',
  },
  {
    id: 'ra-2',
    match: 'India vs Australia (T20 Chase)',
    sport: 'Cricket',
    predictedOutcome: 'India Chase Win',
    probability: 64.5,
    analysisDate: '2025-02-12',
  },
  {
    id: 'ra-3',
    match: 'Boston Celtics vs Denver Nuggets',
    sport: 'Basketball',
    predictedOutcome: 'Boston Celtics Win',
    probability: 58.2,
    analysisDate: '2025-02-10',
  },
  {
    id: 'ra-4',
    match: 'Arsenal vs Chelsea',
    sport: 'Football',
    predictedOutcome: 'Arsenal Win',
    probability: 53.4,
    analysisDate: '2025-02-08',
  },
  {
    id: 'ra-5',
    match: 'England vs South Africa (T20)',
    sport: 'Cricket',
    predictedOutcome: 'South Africa Defend',
    probability: 61.8,
    analysisDate: '2025-02-05',
  },
  {
    id: 'ra-6',
    match: 'Los Angeles vs Golden State',
    sport: 'Basketball',
    predictedOutcome: 'Los Angeles Win',
    probability: 55.9,
    analysisDate: '2025-02-02',
  },
];

export const FOOTBALL_PRESETS: Array<{ label: string; data: FootballInput }> = [
  {
    label: 'Manchester City vs Liverpool (Sample)',
    data: {
      homeTeam: 'Manchester City',
      awayTeam: 'Liverpool',
      homeStrength: 86,
      awayStrength: 84,
      homeForm: 8,
      awayForm: 8,
      homeAvgGoals: 2.1,
      awayAvgGoals: 1.9,
      homeDefense: 8,
      awayDefense: 7,
      homeAdvantage: true,
    },
  },
  {
    label: 'Arsenal vs Everton (Strong Favorite)',
    data: {
      homeTeam: 'Arsenal',
      awayTeam: 'Everton',
      homeStrength: 85,
      awayStrength: 58,
      homeForm: 8,
      awayForm: 5,
      homeAvgGoals: 2.2,
      awayAvgGoals: 1.0,
      homeDefense: 8,
      awayDefense: 5,
      homeAdvantage: true,
    },
  },
  {
    label: 'Real Madrid vs Barcelona (Even Rivalry)',
    data: {
      homeTeam: 'Real Madrid',
      awayTeam: 'Barcelona',
      homeStrength: 88,
      awayStrength: 87,
      homeForm: 8,
      awayForm: 8,
      homeAvgGoals: 2.2,
      awayAvgGoals: 2.1,
      homeDefense: 7,
      awayDefense: 7,
      homeAdvantage: true,
    },
  },
];

export const CRICKET_DEMO_SAMPLE: CricketChaseInput = {
  battingTeam: 'Blue Strikers',
  bowlingTeam: 'Crimson Royals',
  targetScore: 180,
  currentScore: 120,
  oversCompleted: '15.0',
  totalOvers: 20,
  wicketsLost: 4,
};

export const BASKETBALL_DEMO_SAMPLE: BasketballInput = {
  homeTeam: 'Metro Titans',
  awayTeam: 'Coastal Hawks',
  homeAvgPoints: 114.5,
  awayAvgPoints: 110.2,
  homeDefenseRating: 108.4,
  awayDefenseRating: 112.8,
  homeForm: 8,
  awayForm: 6,
  homeAdvantage: true,
};
