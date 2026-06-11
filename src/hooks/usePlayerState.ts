import { useEffect, useMemo, useState } from 'react';
import type { PlayerState } from '../types';
import { generateGameSeed, getRoleForSeat } from '../utils/random';

const STORAGE_KEY = 'sanguosha.longhu.playerState';

function parseStoredState(value: string | null): PlayerState | null {
  if (!value) return null;

  try {
    const parsed = JSON.parse(value) as Partial<PlayerState>;
    if (
      typeof parsed.gameSeed === 'string' &&
      typeof parsed.seat === 'number' &&
      typeof parsed.role === 'string' &&
      typeof parsed.revealed === 'boolean'
    ) {
      return {
        gameSeed: parsed.gameSeed,
        seat: parsed.seat,
        role: parsed.role as PlayerState['role'],
        revealed: parsed.revealed,
        gameStarted: typeof parsed.gameStarted === 'boolean' ? parsed.gameStarted : false
      };
    }
  } catch {
    return null;
  }

  return null;
}

export function usePlayerState() {
  const [gameSeed, setGameSeed] = useState(() => generateGameSeed());
  const [seat, setSeat] = useState<number | null>(null);
  const [playerState, setPlayerState] = useState<PlayerState | null>(() => {
    if (typeof window === 'undefined') return null;
    return parseStoredState(window.localStorage.getItem(STORAGE_KEY));
  });
  const [cardOpen, setCardOpen] = useState(false);

  useEffect(() => {
    if (!playerState) return;
    setGameSeed(playerState.gameSeed);
    setSeat(playerState.seat);
    setCardOpen(playerState.revealed);
  }, [playerState]);

  const selectedRole = useMemo(() => playerState?.role ?? null, [playerState]);
  const seatLocked = Boolean(playerState);

  function chooseSeat(nextSeat: number) {
    if (seatLocked) return;
    setSeat(nextSeat);
  }

  function revealRole() {
    if (!gameSeed.trim() || seat === null) return;

    const role = getRoleForSeat(gameSeed, seat);
    const nextState: PlayerState = {
      gameSeed: gameSeed.trim(),
      seat,
      role,
      revealed: false,
      gameStarted: false
    };

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    setPlayerState(nextState);
    setCardOpen(false);
  }

  function flipCard() {
    if (!selectedRole || playerState?.revealed || playerState?.gameStarted) return;
    setCardOpen((isOpen) => !isOpen);
  }

  function startGame() {
    if (!playerState) return;
    const nextState = { ...playerState, gameStarted: true };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    setPlayerState(nextState);
    setCardOpen(false);
  }

  function markDead() {
    if (!playerState) return;
    const nextState = { ...playerState, revealed: true };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    setPlayerState(nextState);
    setCardOpen(true);
  }

  function startNewGame() {
    window.localStorage.removeItem(STORAGE_KEY);
    setPlayerState(null);
    setSeat(null);
    setCardOpen(false);
    setGameSeed(generateGameSeed());
  }

  return {
    gameSeed,
    setGameSeed,
    seat,
    chooseSeat,
    seatLocked,
    playerState,
    selectedRole,
    cardOpen,
    revealRole,
    flipCard,
    startGame,
    markDead,
    startNewGame,
    canReveal: Boolean(gameSeed.trim() && seat !== null && !playerState)
  };
}
