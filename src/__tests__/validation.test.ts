import { describe, expect, it } from 'vitest';
import { BASKETBALL_DEMO_SAMPLE, FOOTBALL_PRESETS } from '../data/sampleStatistics';
import {
  isValidThemeId,
  sanitizeLabel,
  validateBasketballInput,
  validateFootballInput,
} from '../utils/validation';

describe('Security & Input Validation Utilities', () => {
  it('strips HTML angle brackets and control characters from text inputs', () => {
    const dirty = '<script>alert(1)</script>\u0007  Arsenal   FC  ';
    const clean = sanitizeLabel(dirty);
    expect(clean).not.toContain('<');
    expect(clean).not.toContain('>');
    expect(clean).toBe('scriptalert(1)/script Arsenal FC');
  });

  it('validates Theme IDs strictly against an allowlist', () => {
    expect(isValidThemeId('midnight-blue')).toBe(true);
    expect(isValidThemeId('emerald-arena')).toBe(true);
    expect(isValidThemeId('purple-vision')).toBe(true);
    expect(isValidThemeId('light-arena')).toBe(true);
    expect(isValidThemeId('crimson-pro')).toBe(true);
    expect(isValidThemeId('__proto__')).toBe(false);
    expect(isValidThemeId('evil-theme')).toBe(false);
    expect(isValidThemeId(123)).toBe(false);
  });

  it('rejects invalid Football inputs and accepts sanitized valid inputs', () => {
    expect(
      validateFootballInput({ ...FOOTBALL_PRESETS[0].data, homeTeam: '   ' }).valid
    ).toBe(false);
    expect(
      validateFootballInput({ ...FOOTBALL_PRESETS[0].data, homeAvgGoals: 9 }).valid
    ).toBe(false);
    expect(
      validateFootballInput({ ...FOOTBALL_PRESETS[0].data, homeStrength: Number.NaN }).valid
    ).toBe(false);

    const ok = validateFootballInput({
      ...FOOTBALL_PRESETS[0].data,
      homeTeam: '<b>Man City</b>',
    });
    expect(ok.valid).toBe(true);
    expect(ok.value?.homeTeam).toBe('bMan City/b');
  });

  it('rejects out-of-range Basketball inputs', () => {
    expect(
      validateBasketballInput({ ...BASKETBALL_DEMO_SAMPLE, homeAvgPoints: 250 }).valid
    ).toBe(false);
    expect(
      validateBasketballInput({ ...BASKETBALL_DEMO_SAMPLE, awayTeam: '' }).valid
    ).toBe(false);
    expect(validateBasketballInput(BASKETBALL_DEMO_SAMPLE).valid).toBe(true);
  });
});
