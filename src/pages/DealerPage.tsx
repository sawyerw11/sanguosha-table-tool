import { useEffect, useState } from 'react';
import { Button } from '../components/Button';
import { RoleCard } from '../components/RoleCard';
import { SeatSelector } from '../components/SeatSelector';
import { SeedInput } from '../components/SeedInput';
import { usePlayerState } from '../hooks/usePlayerState';
import { useScreenWakeLock } from '../hooks/useScreenWakeLock';
import { generateGameSeed, getTraitorSeatForCommander } from '../utils/random';
import { isCommander } from '../utils/roles';

const title = '\u9f99\u864e\u5c06\u53d1\u724c\u5668';
const viewRoleLabel = '\u67e5\u770b\u8eab\u4efd';
const startGameLabel = '\u5f00\u59cb\u6e38\u620f';
const deadButtonLabel = '\u6211\u5df2\u6b7b\u4ea1';
const confirmDeadLabel = '\u786e\u8ba4\u9635\u4ea1\u516c\u5f00';
const confirmNewGameLabel = '\u786e\u8ba4\u65b0\u5c40';
const reviewRoleLabel = '\u518d\u6b21\u67e5\u770b\u8eab\u4efd';
const confirmReviewRoleLabel = '\u786e\u8ba4\u67e5\u770b\u8eab\u4efd';
const hideRoleLabel = '\u9690\u85cf\u8eab\u4efd';
const cancelLabel = '\u53d6\u6d88';
const newGameLabel = '\u65b0\u7684\u4e00\u5c40';
const seedMetaLabel = '\u5c40\u7801';
const roundMetaLabel = '\u672c\u5c40';
const traitorSeatLabel = '\u5185\u5978\u5ea7\u4f4d';
const countdownSuffixLabel = '\u79d2\u540e\u81ea\u52a8\u9690\u85cf';
const wakeLockActiveLabel = '\u5c4f\u5e55\u5e38\u4eae\u4e2d';
const wakeLockUnavailableLabel = '\u5c4f\u5e55\u5e38\u4eae\u672a\u542f\u7528\uff0c\u8bf7\u624b\u52a8\u4fdd\u6301\u4eae\u5c4f';
const waitingStatusLabel = '\u5f85\u9009\u5ea7';
const seatedStatusLabel = '\u5df2\u843d\u5ea7';
const lockedStatusLabel = '\u8eab\u4efd\u5df2\u9501\u5b9a';
const playingStatusLabel = '\u6e38\u620f\u4e2d';
const revealedStatusLabel = '\u9635\u4ea1\u516c\u5f00';
const confirmDeathStatusLabel = '\u786e\u8ba4\u9635\u4ea1';
const confirmNewGameStatusLabel = '\u786e\u8ba4\u65b0\u5c40';
const confirmReviewStatusLabel = '\u786e\u8ba4\u590d\u770b';
const reviewingStatusLabel = '\u590d\u770b\u8eab\u4efd';
const waitingStatusDetail = '\u8f93\u5165\u5c40\u7801\uff0c\u9009\u62e9\u5ea7\u4f4d\u540e\u67e5\u770b\u8eab\u4efd';
const lockedStatusDetail = '\u7ffb\u724c\u786e\u8ba4\u540e\u5373\u53ef\u5f00\u59cb\u6e38\u620f';
const revealedStatusDetail = '\u8eab\u4efd\u5df2\u5411\u5168\u573a\u516c\u5f00';
const confirmDeathStatusDetail = '\u786e\u8ba4\u540e\u4f60\u7684\u8eab\u4efd\u5c06\u516c\u5f00';
const confirmNewGameStatusDetail = '\u786e\u8ba4\u540e\u5c06\u6e05\u7a7a\u672c\u5c40\u72b6\u6001';
const confirmReviewStatusDetail = '\u8eab\u4efd\u5c06\u663e\u793a 5 \u79d2';
const cannotRevealHint = '\u5148\u8f93\u5165\u5c40\u7801\u5e76\u9009\u62e9\u5ea7\u4f4d';
const seatReadySuffix = '\u53f7\u4f4d\u5df2\u5c31\u4f4d\uff0c\u53ef\u4ee5\u67e5\u770b\u8eab\u4efd';
const hiddenIdentitySuffix = '\u53f7\u4f4d / \u8eab\u4efd\u5df2\u9690\u85cf';
const reviewingStatusPrefix = '\u5269\u4f59';
const reviewingStatusSuffix = '\u79d2\uff0c\u8bf7\u907f\u5f00\u4ed6\u4eba\u89c6\u7ebf';

export function DealerPage() {
  const [isConfirmingDeath, setIsConfirmingDeath] = useState(false);
  const [isConfirmingNewGame, setIsConfirmingNewGame] = useState(false);
  const [isConfirmingReview, setIsConfirmingReview] = useState(false);
  const [isReviewingRole, setIsReviewingRole] = useState(false);
  const [reviewSecondsLeft, setReviewSecondsLeft] = useState(0);
  const {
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
    canReveal
  } = usePlayerState();
  const gameStarted = Boolean(playerState?.gameStarted);
  const { requestWakeLock, releaseWakeLock, wakeLockStatus } = useScreenWakeLock(gameStarted);
  const traitorSeat =
    playerState && !gameStarted && isCommander(playerState.role)
      ? getTraitorSeatForCommander(playerState.gameSeed, playerState.role)
      : null;
  const reviewTraitorSeat =
    playerState && gameStarted && isReviewingRole && isCommander(playerState.role)
      ? getTraitorSeatForCommander(playerState.gameSeed, playerState.role)
      : null;
  const traitorCardHintSeat = traitorSeat ?? reviewTraitorSeat;
  const traitorCardHint = traitorCardHintSeat ? `${traitorSeatLabel} ${traitorCardHintSeat}\u53f7\u4f4d` : null;
  const metaInfo = playerState ? `${playerState.seat}${gameStarted ? hiddenIdentitySuffix : '\u53f7\u4f4d'} | ${roundMetaLabel} ${playerState.gameSeed}` : null;
  const status =
    isConfirmingDeath
      ? { label: confirmDeathStatusLabel, detail: confirmDeathStatusDetail, tone: 'danger' }
      : isConfirmingNewGame
        ? { label: confirmNewGameStatusLabel, detail: confirmNewGameStatusDetail, tone: 'danger' }
        : isConfirmingReview
          ? { label: confirmReviewStatusLabel, detail: confirmReviewStatusDetail, tone: 'active' }
          : isReviewingRole
            ? {
                label: reviewingStatusLabel,
                detail: `${reviewingStatusPrefix} ${reviewSecondsLeft} ${reviewingStatusSuffix}`,
                tone: 'active'
              }
            : playerState?.revealed
              ? { label: revealedStatusLabel, detail: revealedStatusDetail, tone: 'danger' }
              : gameStarted
                ? {
                    label: playingStatusLabel,
                    detail: `${playerState?.seat ?? seat}${hiddenIdentitySuffix}`,
                    tone: 'active'
                  }
                : playerState
                  ? { label: lockedStatusLabel, detail: lockedStatusDetail, tone: 'active' }
                  : seat
                    ? { label: seatedStatusLabel, detail: `${seat}${seatReadySuffix}`, tone: 'ready' }
                    : { label: waitingStatusLabel, detail: waitingStatusDetail, tone: 'idle' };
  const statusToneClass =
    status.tone === 'danger'
      ? 'border-tiger-300/45 bg-tiger-700/18 text-tiger-300'
      : status.tone === 'active'
        ? 'border-imperial-300/42 bg-black/22 text-imperial-200'
        : status.tone === 'ready'
          ? 'border-dragon-300/38 bg-dragon-600/12 text-dragon-300'
          : 'border-imperial-500/28 bg-black/18 text-imperial-300';

  useEffect(() => {
    if (!isReviewingRole) return;

    if (reviewSecondsLeft <= 0) {
      setIsReviewingRole(false);
      return;
    }

    const timerId = window.setTimeout(() => {
      setReviewSecondsLeft((seconds) => {
        if (seconds <= 1) {
          setIsReviewingRole(false);
          return 0;
        }

        return seconds - 1;
      });
    }, 1000);

    return () => window.clearTimeout(timerId);
  }, [isReviewingRole, reviewSecondsLeft]);

  function handleStartGame() {
    setIsConfirmingDeath(false);
    setIsConfirmingNewGame(false);
    setIsConfirmingReview(false);
    setIsReviewingRole(false);
    setReviewSecondsLeft(0);
    startGame();
    void requestWakeLock();
  }

  function handleConfirmDead() {
    markDead();
    setIsConfirmingDeath(false);
    setIsConfirmingNewGame(false);
    setIsConfirmingReview(false);
    setIsReviewingRole(false);
    setReviewSecondsLeft(0);
  }

  function handleStartNewGame() {
    setIsConfirmingDeath(false);
    setIsConfirmingNewGame(false);
    setIsConfirmingReview(false);
    setIsReviewingRole(false);
    setReviewSecondsLeft(0);
    void releaseWakeLock();
    startNewGame();
  }

  function requestNewGame() {
    if (gameStarted) {
      setIsConfirmingDeath(false);
      setIsConfirmingReview(false);
      setIsReviewingRole(false);
      setReviewSecondsLeft(0);
      setIsConfirmingNewGame(true);
      return;
    }

    handleStartNewGame();
  }

  function requestReviewRole() {
    if (playerState?.revealed) return;

    if (isReviewingRole) {
      setIsReviewingRole(false);
      setIsConfirmingReview(false);
      setReviewSecondsLeft(0);
      return;
    }

    setIsConfirmingDeath(false);
    setIsConfirmingNewGame(false);
    setIsConfirmingReview(true);
  }

  function handleConfirmReviewRole() {
    setIsConfirmingReview(false);
    setIsReviewingRole(true);
    setReviewSecondsLeft(5);
  }

  function requestDeath() {
    setIsReviewingRole(false);
    setReviewSecondsLeft(0);
    setIsConfirmingReview(false);
    setIsConfirmingNewGame(false);
    setIsConfirmingDeath(true);
  }

  return (
    <main className={`fixed inset-0 w-full h-full overflow-hidden bg-lacquer-950 px-4 text-white transition-all duration-500 ${gameStarted ? 'pt-[calc(env(safe-area-inset-top)+0.5rem)] pb-1' : 'py-3'}`}>
      <div className="wood-bg absolute inset-0" aria-hidden="true" />
      <div className={`relative mx-auto flex h-full max-h-full w-full flex-col ${gameStarted ? 'max-w-[480px]' : 'max-w-[430px]'}`}>
        <header className={`shrink-0 pt-[env(safe-area-inset-top)] text-center transition-all duration-700 ease-in-out ${gameStarted ? 'h-0 overflow-hidden opacity-0' : 'pb-2 opacity-100'}`}>
          <h1 className={`font-display font-black tracking-normal text-imperial-200 drop-shadow transition-all duration-500 ${playerState ? 'text-sm opacity-50 mb-1' : 'text-[2.35rem]'}`}>
            {title}
          </h1>
          <div className="flex flex-col items-center gap-0.5" aria-live="polite">
            <h2 className={`font-display font-black tracking-[0.25em] text-imperial-200 drop-shadow-[0_4px_16px_rgba(214,168,76,0.6)] ${playerState ? 'text-[1.75rem]' : 'text-4xl'}`}>
              {status.label}
            </h2>
            <p className="text-[0.85rem] font-semibold tracking-wide text-white/75 drop-shadow">{status.detail}</p>
            {playerState && !gameStarted ? (
              <p className="mt-2 rounded-full border border-imperial-500/20 bg-black/40 px-3 py-1 text-xs font-black tracking-widest text-imperial-200/80 backdrop-blur-sm">
                {roundMetaLabel} {playerState.gameSeed}
              </p>
            ) : null}
          </div>
        </header>

        {/* Settings moved to footer for bottom-heavy layout */}

        <section className={`relative z-30 flex min-h-0 flex-1 justify-center transition-all duration-700 ${playerState ? 'items-center py-0 scale-105' : 'items-start pt-2 pb-0 drop-shadow-[0_18px_32px_rgba(0,0,0,0.72)]'}`}>
          <RoleCard
            role={selectedRole}
            seat={playerState?.seat ?? seat}
            isOpen={cardOpen || isReviewingRole || Boolean(playerState?.revealed)}
            isDead={Boolean(playerState?.revealed)}
            isGameStarted={gameStarted && !playerState?.revealed}
            isFullscreen={Boolean(playerState)}
            frontHint={traitorCardHint}
            metaInfo={metaInfo}
            onFlip={flipCard}
            waitingContent={
              <SeedInput
                value={gameSeed}
                disabled={seatLocked}
                onChange={setGameSeed}
                onRandom={() => setGameSeed(generateGameSeed())}
              />
            }
          />
        </section>

        <footer className={`relative z-10 shrink-0 space-y-4 pb-[env(safe-area-inset-bottom)] transition-all duration-700 ease-in-out ${!playerState ? '-mt-6' : ''} ${gameStarted ? 'opacity-25 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'}`}>
          {!playerState ? (
            <div className="relative overflow-hidden rounded-2xl border border-imperial-500/20 bg-gradient-to-b from-lacquer-950/72 via-lacquer-950/88 to-lacquer-950/95 p-4 pt-12 shadow-[0_-10px_40px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,240,191,0.05),inset_0_24px_38px_rgba(0,0,0,0.24)] backdrop-blur-xl before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-16 before:bg-gradient-to-b before:from-black/42 before:to-transparent">
              <SeatSelector selectedSeat={seat} disabled={seatLocked} onSelect={chooseSeat} />
            </div>
          ) : !gameStarted ? null : (
            <div className="flex flex-col gap-3 rounded-2xl border border-imperial-500/20 bg-lacquer-950/70 p-4 shadow-soft-panel backdrop-blur-md text-center">
              <h2 className="font-display font-black tracking-[0.25em] text-imperial-200 drop-shadow-[0_4px_16px_rgba(214,168,76,0.6)] text-4xl">
                {status.label}
              </h2>
              <Button
                variant="ghost"
                disabled={playerState.revealed}
                className="mt-1 w-full text-base tracking-[0.2em] border border-imperial-500/20"
                onClick={requestReviewRole}
              >
                {isReviewingRole ? hideRoleLabel : reviewRoleLabel}
              </Button>
            </div>
          )}

          <div className="space-y-3">
          {!playerState ? (
            <div className="space-y-2 px-1">
              <Button 
                className="w-full h-14 text-lg font-display tracking-widest shadow-[0_0_20px_rgba(214,168,76,0.15)] transition-all" 
                disabled={!canReveal} 
                onClick={revealRole}
              >
                {viewRoleLabel}
              </Button>
              {!canReveal ? <p className="text-center text-[0.68rem] font-semibold tracking-wider text-imperial-300/40 drop-shadow">{cannotRevealHint}</p> : null}
            </div>
          ) : !gameStarted ? (
            <div className="grid grid-cols-2 gap-3">
              <Button onClick={handleStartGame}>{startGameLabel}</Button>
              <Button variant="ghost" onClick={requestNewGame}>
                {newGameLabel}
              </Button>
            </div>
          ) : isConfirmingReview ? (
            <div className="grid grid-cols-2 gap-3">
              <Button onClick={handleConfirmReviewRole}>{confirmReviewRoleLabel}</Button>
              <Button variant="ghost" onClick={() => setIsConfirmingReview(false)}>
                {cancelLabel}
              </Button>
            </div>
          ) : isConfirmingDeath ? (
            <div className="grid grid-cols-2 gap-3">
              <Button variant="ghost" onClick={() => setIsConfirmingDeath(false)}>
                {cancelLabel}
              </Button>
              <Button variant="danger" onClick={handleConfirmDead}>
                {confirmDeadLabel}
              </Button>
            </div>
          ) : isConfirmingNewGame ? (
            <div className="grid grid-cols-2 gap-3">
              <Button variant="danger" onClick={handleStartNewGame}>
                {confirmNewGameLabel}
              </Button>
              <Button variant="ghost" onClick={() => setIsConfirmingNewGame(false)}>
                {cancelLabel}
              </Button>
            </div>
          ) : (
            <div className={`grid ${playerState.revealed ? 'grid-cols-1' : 'grid-cols-2'} gap-3`}>
              {!playerState.revealed ? (
                <Button variant="danger" onClick={requestDeath}>
                  {deadButtonLabel}
                </Button>
              ) : null}
              <Button variant="ghost" onClick={requestNewGame}>
                {newGameLabel}
              </Button>
            </div>
          )}
          </div>
          {isReviewingRole ? (
            <div className="space-y-1 text-center text-xs font-black tracking-widest text-imperial-200/80">
              <p>
                {reviewSecondsLeft}
                {countdownSuffixLabel}
              </p>
            </div>
          ) : null}
          {gameStarted && wakeLockStatus !== 'idle' ? (
            <p className="text-center text-[0.7rem] font-semibold tracking-wider text-imperial-200/50">
              {wakeLockStatus === 'active' ? wakeLockActiveLabel : wakeLockUnavailableLabel}
            </p>
          ) : null}
          {!playerState ? (
            <Button variant="ghost" className="w-full tracking-widest" onClick={requestNewGame}>
              {newGameLabel}
            </Button>
          ) : null}
        </footer>
      </div>
    </main>
  );
}
