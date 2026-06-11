import type { Role } from '../types';
import { getCamp, getRoleTitle, isCommander, isTraitor } from '../utils/roles';

interface RoleCardProps {
  role: Role | null;
  seat: number | null;
  isOpen: boolean;
  isDead: boolean;
  isGameStarted: boolean;
  isFullscreen: boolean;
  frontHint?: string | null;
  metaInfo?: string | null;
  waitingContent?: React.ReactNode;
  onFlip: () => void;
}

const identityCardLabel = '\u8eab\u4efd\u724c';
const cardBackLabel = '\u9f99\u864e\u724c';
const deadLabel = '\u5df2\u9635\u4ea1';
const dragonCampLabel = '\u9f99\u9635\u8425';
const tigerCampLabel = '\u864e\u9635\u8425';
const unrevealedLabel = '\u672a\u53d1\u724c';
const waitingCardLabel = '\u5019\u573a\u724c';
const chooseSeatPrompt = '\u8bf7\u9009\u62e9\u5ea7\u4f4d';
const selectedSeatPrefix = '\u5df2\u9009\u62e9';
const lockSeatHint = '\uff0c\u67e5\u770b\u8eab\u4efd\u540e\u9501\u5b9a\u5ea7\u4f4d';
const publicLabel = '\u516c\u5f00\u5c55\u793a';
const flipBackLabel = '\u70b9\u51fb\u7ffb\u56de\u9690\u85cf';
const tapToFlipLabel = '\u70b9\u51fb\u53cd\u8f6c';
const inGameLabel = '\u6e38\u620f\u4e2d';
const commanderLabel = '\u4e3b\u5e05';
const seatLabel = '\u5ea7\u4f4d';
const waitingDeckLabel = '\u5f85\u53d1\u724c\u5806';
const seatSuffix = '\u53f7\u4f4d';
const waitingCards = ['\u58f9', '\u8cb3', '\u53c3', '\u8086', '\u4f0d', '\u9678', '\u67d2', '\u634c'] as const;

export function RoleCard({ role, seat, isOpen, isDead, isGameStarted, isFullscreen, frontHint, metaInfo, waitingContent, onFlip }: RoleCardProps) {
  if (!role) {
    const prompt = seat ? `${selectedSeatPrefix} ${seat}${seatSuffix}${lockSeatHint}` : chooseSeatPrompt;

    return (
      <div
        className={`waiting-panel mx-auto w-full rounded-[1.15rem] border border-imperial-500/28 bg-black/22 px-4 py-5 text-center shadow-soft-panel backdrop-blur-sm ${isFullscreen ? 'card-fullscreen' : 'max-w-[300px]'}`}
        aria-live="polite"
      >
        <div className="flex w-full flex-col items-center justify-center min-h-[160px]">
          {waitingContent}
        </div>
        <p className="mt-4 text-sm font-black text-imperial-200 drop-shadow">{prompt}</p>
      </div>
    );
  }

  const camp = role ? getCamp(role) : null;
  const isDragon = camp === 'dragon';
  const frontCamp = isDead && isTraitor(role) ? (role.startsWith('\u9f99') ? 'dragon' : 'tiger') : camp;
  const isFrontDragon = frontCamp === 'dragon';
  const backCampClass = camp === 'dragon' ? 'card-back-dragon' : camp === 'tiger' ? 'card-back-tiger' : 'card-back-idle';
  const campLabel = isDragon ? dragonCampLabel : tigerCampLabel;
  const backTitle = role ? (isGameStarted && isCommander(role) ? commanderLabel : campLabel) : cardBackLabel;
  const backHint = role ? (isGameStarted ? inGameLabel : tapToFlipLabel) : unrevealedLabel;

  return (
    <button
      type="button"
      className={`card-scene mx-auto block aspect-[5/7] w-full rounded-[1.15rem] outline-none focus-visible:ring-2 focus-visible:ring-imperial-200 focus-visible:ring-offset-2 focus-visible:ring-offset-lacquer-950 disabled:cursor-default ${isFullscreen ? 'card-fullscreen' : 'max-w-[300px]'}`}
      onClick={onFlip}
      disabled={!role || isDead || isGameStarted}
      aria-label={role ? identityCardLabel : cardBackLabel}
    >
      <div className={`card-transform ${isOpen ? 'card-open' : ''}`}>
        <div className={`card-face card-back ${backCampClass}`}>
          <div className="absolute inset-3.5 rounded-[0.95rem] border border-imperial-200/15 shadow-[0_0_15px_rgba(214,168,76,0.15)]" />
          <div className="absolute inset-6 rounded-[0.75rem] border border-imperial-500/10 shadow-[inset_0_0_20px_rgba(214,168,76,0.08)]" />
          <div className="relative flex h-full flex-col items-center justify-between px-6 py-7">
            <div className="rounded-full border border-imperial-200/32 bg-black/18 px-4 py-1 text-xs font-black tracking-widest text-imperial-200/86">
              {cardBackLabel}
            </div>
            {role && isGameStarted ? (
              <div className="rotate-180 text-center font-display">
                <div className="text-xs font-black tracking-widest text-imperial-200/72">{seatLabel}</div>
                <div className="mt-1 whitespace-nowrap text-[4.8rem] font-black leading-none text-imperial-200 drop-shadow-xl">
                  {seat}
                  <span className="ml-1 text-3xl">{seatSuffix}</span>
                </div>
                <div className="mt-4 whitespace-nowrap text-[4.6rem] font-black leading-none tracking-widest text-imperial-200 drop-shadow-[0_4px_12px_rgba(214,168,76,0.6)]">
                  {isCommander(role) ? commanderLabel : campLabel}
                </div>
                <div className="mt-4 whitespace-nowrap text-3xl font-black tracking-[0.25em] text-imperial-200/78">
                  {isCommander(role) ? campLabel : ''}
                </div>
              </div>
            ) : (
              <div className="text-center font-display">
                <div className="whitespace-nowrap text-[4.2rem] font-black leading-none tracking-widest text-imperial-200 drop-shadow-[0_4px_12px_rgba(214,168,76,0.6)]">{backTitle}</div>
              </div>
            )}
            <div className={`flex min-h-10 w-[96%] items-center justify-center rounded-full border border-white/14 bg-black/26 px-2 py-2.5 font-black shadow-[0_0_18px_rgba(0,0,0,0.2)] ${metaInfo ? 'text-[0.85rem] tracking-wider text-imperial-200/95 font-sans' : 'text-sm text-white/88'}`}>
              {metaInfo ?? backHint}
            </div>
          </div>
        </div>

        <div className={`card-face card-front ${isFrontDragon ? 'card-dragon' : 'card-tiger'}`}>
          <div className="absolute inset-3.5 rounded-[0.95rem] border border-white/10 shadow-[0_0_15px_rgba(255,255,255,0.15)]" />
          <div className="absolute inset-6 rounded-[0.75rem] border border-white/5 shadow-[inset_0_0_20px_rgba(255,255,255,0.1)]" />
          <div className="relative flex h-full flex-col items-center justify-between px-5 py-7">
            <div className="rounded-full border border-white/20 bg-black/18 px-4 py-1 text-xs font-black tracking-widest text-white/82 shrink-0">
              {isDead ? deadLabel : cardBackLabel}
            </div>
            {isDead ? (
              <div className="flex flex-1 min-h-0 flex-col justify-center py-4 text-center font-display">
                <div className="whitespace-nowrap text-[4.6rem] font-black leading-none tracking-widest text-white drop-shadow-[0_4px_16px_rgba(255,255,255,0.4)]">
                  {role ?? unrevealedLabel}
                </div>
                <div className="mt-4 whitespace-nowrap text-2xl font-black tracking-[0.2em] text-white/90">{role ? campLabel : ''}</div>
                <div className="mt-2 whitespace-nowrap text-base font-black tracking-[0.3em] text-white/70">{role ? getRoleTitle(role) : ''}</div>
              </div>
            ) : (
              <div className="flex flex-1 min-h-0 flex-col justify-center py-4 text-center font-display">
                <div className="whitespace-nowrap text-[4.6rem] font-black leading-none tracking-widest text-white drop-shadow-[0_4px_16px_rgba(255,255,255,0.4)]">
                  {role ? campLabel : '?'}
                </div>
                <div className="mt-4 whitespace-nowrap text-[3.2rem] font-black tracking-widest text-white drop-shadow-xl">
                  {role ?? unrevealedLabel}
                </div>
                <div className="mt-3 whitespace-nowrap text-xl font-black tracking-[0.3em] text-white/84">{role ? getRoleTitle(role) : ''}</div>
              </div>
            )}
            <div className="flex min-h-9 items-center px-5 text-center text-xs font-black leading-snug text-white/72 shrink-0">
              {isDead ? publicLabel : frontHint ?? flipBackLabel}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
