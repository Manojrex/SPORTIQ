import { BasketballInput, FootballInput, ThemeId } from '../types/sports';

const ALLOWED_THEMES: readonly ThemeId[] = [
  'midnight-blue',
  'emerald-arena',
  'purple-vision',
  'light-arena',
  'crimson-pro',
];

export interface ValidationResult<T> {
  valid: boolean;
  value?: T;
  error?: string;
}

/**
 * Sanitizes user-supplied text labels (e.g., team names) by removing
 * control characters, angle brackets, and trimming excessive whitespace.
 */
export function sanitizeLabel(raw: string, maxLength = 48): string {
  const cleaned = Array.from(raw)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 32 && code !== 127 && ch !== '<' && ch !== '>';
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.slice(0, maxLength);
}

export function isValidThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && (ALLOWED_THEMES as readonly string[]).includes(value);
}

export function validateFiniteRange(
  value: number,
  min: number,
  max: number,
  fieldName: string
): string | null {
  if (!Number.isFinite(value)) {
    return `${fieldName} must be a valid number.`;
  }
  if (value < min || value > max) {
    return `${fieldName} must be between ${min} and ${max}.`;
  }
  return null;
}

export function validateFootballInput(input: FootballInput): ValidationResult<FootballInput> {
  const homeTeam = sanitizeLabel(input.homeTeam);
  const awayTeam = sanitizeLabel(input.awayTeam);

  if (!homeTeam || !awayTeam) {
    return { valid: false, error: 'Both Home Team Name and Away Team Name are required.' };
  }

  const checks = [
    validateFiniteRange(input.homeStrength, 1, 100, 'Home Team Strength'),
    validateFiniteRange(input.awayStrength, 1, 100, 'Away Team Strength'),
    validateFiniteRange(input.homeForm, 1, 10, 'Home Recent Form'),
    validateFiniteRange(input.awayForm, 1, 10, 'Away Recent Form'),
    validateFiniteRange(input.homeAvgGoals, 0, 5, 'Home Goals Per Match'),
    validateFiniteRange(input.awayAvgGoals, 0, 5, 'Away Goals Per Match'),
    validateFiniteRange(input.homeDefense, 1, 10, 'Home Defensive Strength'),
    validateFiniteRange(input.awayDefense, 1, 10, 'Away Defensive Strength'),
  ];

  const firstErr = checks.find((e) => e !== null);
  if (firstErr) {
    return { valid: false, error: firstErr };
  }

  return {
    valid: true,
    value: {
      ...input,
      homeTeam,
      awayTeam,
    },
  };
}

export function validateBasketballInput(input: BasketballInput): ValidationResult<BasketballInput> {
  const homeTeam = sanitizeLabel(input.homeTeam);
  const awayTeam = sanitizeLabel(input.awayTeam);

  if (!homeTeam || !awayTeam) {
    return { valid: false, error: 'Both Home Team and Away Team names are required.' };
  }

  const checks = [
    validateFiniteRange(input.homeAvgPoints, 60, 150, 'Home Avg Points'),
    validateFiniteRange(input.awayAvgPoints, 60, 150, 'Away Avg Points'),
    validateFiniteRange(input.homeDefenseRating, 70, 140, 'Home Defensive Rating'),
    validateFiniteRange(input.awayDefenseRating, 70, 140, 'Away Defensive Rating'),
    validateFiniteRange(input.homeForm, 1, 10, 'Home Recent Form'),
    validateFiniteRange(input.awayForm, 1, 10, 'Away Recent Form'),
  ];

  const firstErr = checks.find((e) => e !== null);
  if (firstErr) {
    return { valid: false, error: firstErr };
  }

  return {
    valid: true,
    value: {
      ...input,
      homeTeam,
      awayTeam,
    },
  };
}
