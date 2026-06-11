import { isCommander, isTraitor, ROLE_POOL } from './roles';
import type { Role } from '../types';

export function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const shuffled = [...items];
  const random = mulberry32(hashSeed(seed));

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
}

export function getRoleForSeat(gameSeed: string, seat: number): Role {
  if (!Number.isInteger(seat) || seat < 1 || seat > ROLE_POOL.length) {
    throw new RangeError('seat must be an integer from 1 to 8');
  }

  const roles = seededShuffle(ROLE_POOL, gameSeed.trim());
  return roles[seat - 1];
}

export function getTraitorSeatForCommander(gameSeed: string, commanderRole: Role): number | null {
  if (!isCommander(commanderRole)) return null;

  const traitorRole = commanderRole.startsWith('\u9f99') ? '\u9f99\u5185\u5978' : '\u864e\u5185\u5978';

  for (let seat = 1; seat <= ROLE_POOL.length; seat += 1) {
    const role = getRoleForSeat(gameSeed, seat);
    if (role === traitorRole && isTraitor(role)) {
      return seat;
    }
  }

  return null;
}

export function generateGameSeed(now = new Date()): string {
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('');
  const timePart = String(now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()).padStart(5, '0');
  const microPart =
    typeof crypto !== 'undefined' && 'getRandomValues' in crypto
      ? crypto.getRandomValues(new Uint32Array(1))[0] % 1000
      : now.getMilliseconds();

  return `${datePart}${timePart}${String(microPart).padStart(3, '0')}`.slice(-6);
}
