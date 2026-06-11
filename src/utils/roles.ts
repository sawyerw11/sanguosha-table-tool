import type { Role } from '../types';

export const ROLE_POOL: readonly Role[] = [
  '\u9f99\u5e05',
  '\u9f99\u62a4\u536b',
  '\u9f99\u62a4\u536b',
  '\u9f99\u5185\u5978',
  '\u864e\u5e05',
  '\u864e\u62a4\u536b',
  '\u864e\u62a4\u536b',
  '\u864e\u5185\u5978'
] as const;

export const SEATS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

const ROLE_CAMPS: Record<Role, 'dragon' | 'tiger'> = {
  '\u9f99\u5e05': 'dragon',
  '\u9f99\u62a4\u536b': 'dragon',
  '\u9f99\u5185\u5978': 'tiger',
  '\u864e\u5e05': 'tiger',
  '\u864e\u62a4\u536b': 'tiger',
  '\u864e\u5185\u5978': 'dragon'
};

export function getCamp(role: Role): 'dragon' | 'tiger' {
  return ROLE_CAMPS[role];
}

export function getRoleTitle(role: Role): '\u4e3b\u5e05' | '\u62a4\u536b' | '\u5185\u5978' {
  if (role.endsWith('\u5e05')) return '\u4e3b\u5e05';
  if (role.endsWith('\u62a4\u536b')) return '\u62a4\u536b';
  return '\u5185\u5978';
}

export function isCommander(role: Role): boolean {
  return getRoleTitle(role) === '\u4e3b\u5e05';
}

export function isTraitor(role: Role): boolean {
  return getRoleTitle(role) === '\u5185\u5978';
}
