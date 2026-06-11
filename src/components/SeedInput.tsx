interface SeedInputProps {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onRandom: () => void;
}

const seedLabel = '\u5c40\u7801';
const randomLabel = '\u968f\u673a';
const seedPlaceholder = '1-6\u4f4d\u6570\u5b57';
const seedHint = '\u540c\u4e00\u5c40\u73a9\u5bb6\u8bf7\u8f93\u5165\u540c\u4e00\u5c40\u7801';

export function SeedInput({ value, disabled, onChange, onRandom }: SeedInputProps) {
  const handleChange = (nextValue: string) => {
    onChange(nextValue.replace(/\D/g, '').slice(0, 6));
  };

  return (
    <div className="w-full px-2">
      <div className="flex items-center justify-between mb-4 px-2">
        <label htmlFor="game-seed" className="text-xs font-black tracking-widest text-imperial-300/80 drop-shadow">
          {seedLabel}
        </label>
        <button
          type="button"
          disabled={disabled}
          onClick={onRandom}
          className="rounded-full border border-imperial-500/20 bg-black/20 px-2.5 py-1 text-[10px] font-black tracking-widest text-imperial-200/70 transition hover:bg-black/40 hover:text-imperial-200 hover:border-imperial-500/40 disabled:opacity-50"
        >
          {randomLabel}
        </button>
      </div>
      <div className="relative">
        <input
          id="game-seed"
          type="number"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          disabled={disabled}
          onFocus={() => {
            if (!disabled && value) onChange('');
          }}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={seedPlaceholder}
          className="w-full bg-transparent px-2 py-2 text-center text-[2.4rem] font-black font-display tracking-[0.25em] text-imperial-200 placeholder:text-imperial-500/15 focus:outline-none disabled:opacity-80 drop-shadow-[0_0_8px_rgba(214,168,76,0.3)] transition-all"
          aria-describedby="seed-hint"
        />
        <div className="absolute bottom-0 left-4 right-4 h-[2px] rounded-full bg-gradient-to-r from-transparent via-imperial-500/40 to-transparent shadow-[0_0_8px_rgba(214,168,76,0.5)]" />
      </div>
      <p id="seed-hint" className="mt-2 text-center text-[10px] font-semibold text-imperial-300/40">
        {seedHint}
      </p>
    </div>
  );
}
