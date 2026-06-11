import { SEATS } from '../utils/roles';

interface SeatSelectorProps {
  selectedSeat: number | null;
  disabled: boolean;
  onSelect: (seat: number) => void;
}

const chooseSeatLabel = '选择将印';
const lockedLabel = '已锁定';
const openLabel = '点选你的专属将印';
const seatSuffix = '\u53f7\u4f4d';

export function SeatSelector({ selectedSeat, disabled, onSelect }: SeatSelectorProps) {
  return (
    <section aria-label={chooseSeatLabel}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-black text-imperial-200">{chooseSeatLabel}</h2>
        <span className="text-[11px] font-semibold text-imperial-300/60">{disabled ? lockedLabel : openLabel}</span>
      </div>
      <div className="grid grid-cols-4 gap-2.5">
        {SEATS.map((seat) => {
          const isSelected = selectedSeat === seat;
          return (
            <button
              key={seat}
              disabled={disabled}
              type="button"
              onClick={() => onSelect(seat)}
              className={`h-14 rounded-md border-2 text-xl font-black font-display outline-none transition-all duration-300 focus-visible:ring-2 focus-visible:ring-tiger-300 focus-visible:ring-offset-2 focus-visible:ring-offset-lacquer-950 ${
                isSelected
                  ? 'border-tiger-400 bg-gradient-to-br from-tiger-500 to-tiger-700 text-white shadow-[0_0_0_1px_rgba(255,176,166,0.32),0_6px_18px_rgba(189,43,29,0.48),inset_0_2px_4px_rgba(255,255,255,0.25),inset_0_0_18px_rgba(255,227,161,0.2)]'
                  : 'border-imperial-500/20 bg-gradient-to-b from-black/40 to-black/60 text-imperial-500/50 shadow-[inset_0_0_8px_rgba(0,0,0,0.6)] hover:bg-black/60 hover:text-imperial-500/80 active:scale-[0.97]'
              } disabled:opacity-85`}
              aria-pressed={isSelected}
            >
              {seat}
              {seatSuffix}
            </button>
          );
        })}
      </div>
    </section>
  );
}
