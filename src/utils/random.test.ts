import { describe, expect, it } from 'vitest';
import { getRoleForSeat, getTraitorSeatForCommander, seededShuffle } from './random';
import { getCamp, isCommander, isTraitor, ROLE_POOL } from './roles';

describe('deterministic role dealing', () => {
  it('returns the same shuffle for the same seed', () => {
    expect(seededShuffle(ROLE_POOL, '483921')).toEqual(seededShuffle(ROLE_POOL, '483921'));
  });

  it('usually returns a different shuffle for a different seed', () => {
    expect(seededShuffle(ROLE_POOL, '483921')).not.toEqual(seededShuffle(ROLE_POOL, '483922'));
  });

  it('preserves the exact role pool counts across eight seats', () => {
    const dealt = Array.from({ length: 8 }, (_, index) => getRoleForSeat('483921', index + 1)).sort();
    expect(dealt).toEqual([...ROLE_POOL].sort());
  });

  it('returns one role for a valid seat', () => {
    expect(ROLE_POOL).toContain(getRoleForSeat('483921', 3));
  });

  it('uses explicit camp ownership for traitors instead of the role prefix', () => {
    expect(getCamp('\u864e\u5185\u5978')).toBe('dragon');
    expect(getCamp('\u9f99\u5185\u5978')).toBe('tiger');
  });

  it('rejects out-of-range seats', () => {
    expect(() => getRoleForSeat('483921', 0)).toThrow(RangeError);
    expect(() => getRoleForSeat('483921', 9)).toThrow(RangeError);
  });

  it('lets every commander identify the traitor seat printed with the same side', () => {
    const seed = '483921';
    const commanderRoles = Array.from({ length: 8 }, (_, index) => getRoleForSeat(seed, index + 1)).filter(isCommander);
    expect(commanderRoles).toHaveLength(2);

    commanderRoles.forEach((commanderRole) => {
      const traitorSeat = getTraitorSeatForCommander(seed, commanderRole);
      expect(traitorSeat).not.toBeNull();

      const traitorRole = getRoleForSeat(seed, traitorSeat!);
      expect(traitorRole).toBe(commanderRole.startsWith('\u9f99') ? '\u9f99\u5185\u5978' : '\u864e\u5185\u5978');
      expect(isTraitor(traitorRole)).toBe(true);
    });
  });

  it('does not reveal traitor seats for non-commanders', () => {
    expect(getTraitorSeatForCommander('483921', '\u9f99\u62a4\u536b')).toBeNull();
  });
});
