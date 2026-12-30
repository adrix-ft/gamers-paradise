import { ALPHABET_KEYS } from '../utils/catalogue';

interface AlphabetJumpBarProps {
  selectedLetter: string;
  availableLetters: Record<string, number>;
  onSelectLetter: (letter: string) => void;
}

export default function AlphabetJumpBar({
  selectedLetter,
  availableLetters,
  onSelectLetter,
}: AlphabetJumpBarProps) {
  return (
    <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto md:flex-wrap hide-scrollbar pb-0.5">
      <button
        type="button"
        onClick={() => onSelectLetter('ALL')}
        className={`px-2.5 sm:px-3 h-7 sm:h-8 rounded-lg text-[10px] sm:text-xs font-semibold uppercase tracking-wider border transition-all cursor-pointer shrink-0 ${
          selectedLetter === 'ALL'
            ? 'bg-[#0B2D5B] text-white border-[#0B2D5B] shadow-xs'
            : 'bg-[#F5F4EE] text-[#4B5563] border-[#E5E7EB] hover:border-gray-300 hover:text-gray-900'
        }`}
      >
        All
      </button>

      {ALPHABET_KEYS.map((letter) => {
        const count = availableLetters[letter] || 0;
        const disabled = count === 0;
        const active = selectedLetter === letter;

        return (
          <button
            key={letter}
            type="button"
            disabled={disabled}
            onClick={() => onSelectLetter(active ? 'ALL' : letter)}
            title={
              disabled
                ? `No games under ${letter}`
                : `${count} game${count > 1 ? 's' : ''} starting with ${letter}`
            }
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-[11px] sm:text-xs font-semibold uppercase border flex items-center justify-center transition-all shrink-0 ${
              active
                ? 'bg-[#0B2D5B] text-white border-[#0B2D5B] shadow-xs cursor-pointer'
                : disabled
                ? 'bg-[#F5F4EE]/50 text-gray-300 border-[#E5E7EB]/50 cursor-not-allowed'
                : 'bg-[#F5F4EE] text-[#1F2937] border-[#E5E7EB] hover:border-[#0B2D5B]/40 hover:bg-white cursor-pointer'
            }`}
          >
            {letter}
          </button>
        );
      })}
    </div>
  );
}
