import { renderHook, act } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { usePlayerState } from './usePlayerState';
import { getRoleForSeat } from '../utils/random';

describe('usePlayerState', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('stores the current player only after reveal', () => {
    const { result } = renderHook(() => usePlayerState());

    act(() => {
      result.current.setGameSeed('483921');
      result.current.chooseSeat(3);
    });

    act(() => {
      result.current.revealRole();
    });

    const stored = JSON.parse(window.localStorage.getItem('sanguosha.longhu.playerState') ?? '{}');
    expect(stored).toEqual({
      gameSeed: '483921',
      seat: 3,
      role: getRoleForSeat('483921', 3),
      revealed: false,
      gameStarted: false
    });
    expect(stored.roles).toBeUndefined();
  });

  it('marks the role as permanently revealed', () => {
    const { result } = renderHook(() => usePlayerState());

    act(() => {
      result.current.setGameSeed('483921');
      result.current.chooseSeat(3);
    });

    act(() => {
      result.current.revealRole();
    });

    act(() => {
      result.current.markDead();
    });

    expect(result.current.playerState?.revealed).toBe(true);
    expect(JSON.parse(window.localStorage.getItem('sanguosha.longhu.playerState') ?? '{}').revealed).toBe(true);
  });

  it('starts the game and prevents further manual flips', () => {
    const { result } = renderHook(() => usePlayerState());

    act(() => {
      result.current.setGameSeed('483921');
      result.current.chooseSeat(3);
    });

    act(() => {
      result.current.revealRole();
    });

    act(() => {
      result.current.flipCard();
    });

    expect(result.current.cardOpen).toBe(true);

    act(() => {
      result.current.startGame();
    });

    expect(result.current.playerState?.gameStarted).toBe(true);
    expect(result.current.cardOpen).toBe(false);

    act(() => {
      result.current.flipCard();
    });

    expect(result.current.cardOpen).toBe(false);
  });

  it('clears stored state for a new game', () => {
    const { result } = renderHook(() => usePlayerState());

    act(() => {
      result.current.setGameSeed('483921');
      result.current.chooseSeat(3);
    });

    act(() => {
      result.current.revealRole();
    });

    act(() => {
      result.current.startNewGame();
    });

    expect(window.localStorage.getItem('sanguosha.longhu.playerState')).toBeNull();
    expect(result.current.playerState).toBeNull();
    expect(result.current.seat).toBeNull();
  });
});
