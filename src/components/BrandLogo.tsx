export type BrandVariant = 'light' | 'dark' | 'badge';
export type BrandLayout = 'horizontal' | 'stacked';

interface BrandMarkProps {
  variant?: BrandVariant;
  className?: string;
}

export function BrandMark({ variant = 'light', className = 'w-10 h-10' }: BrandMarkProps) {
  const isDark = variant === 'dark';
  const strokeMain = isDark ? '#FCFBF6' : '#0B2D5B';
  const bodyFill = isDark ? '#111827' : '#FFFFFF';
  const innerFill = isDark ? '#1F2937' : '#FCFBF6';
  const sunColor = '#13B5D8';

  return (
    <svg
      viewBox="0 0 120 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {variant === 'badge' && (
        <rect
          x="3"
          y="3"
          width="114"
          height="106"
          rx="26"
          fill="#FCFBF6"
          stroke="#E5E7EB"
          strokeWidth="3.5"
        />
      )}

      {/* Cyan Rising Sun Arc */}
      <path
        d="M46 44 A14 14 0 0 1 74 44"
        stroke={sunColor}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />

      {/* Controller Outer Body */}
      <path
        d="M31 42 C24 42 19 48 17 58 L13 81 C11.5 90 18 96 25 94 C30 92.5 34 87 37 81 L43 72 H77 L83 81 C86 87 90 92.5 95 94 C102 96 108.5 90 107 81 L103 58 C101 48 96 42 89 42 Z"
        fill={bodyFill}
        stroke={strokeMain}
        strokeWidth="4.2"
        strokeLinejoin="round"
      />

      {/* Shoulder Bumpers */}
      <path d="M25 41 C27 37 33 36 38 38" stroke={strokeMain} strokeWidth="3.6" strokeLinecap="round" />
      <path d="M95 41 C93 37 87 36 82 38" stroke={strokeMain} strokeWidth="3.6" strokeLinecap="round" />

      {/* Touchpad */}
      <path
        d="M45 42 H75 L73 54 C72.5 56 70.5 57.5 68 57.5 H52 C49.5 57.5 47.5 56 47 54 Z"
        fill={innerFill}
        stroke={strokeMain}
        strokeWidth="3"
      />

      {/* Palm Tree Trunk & Fronds */}
      <path d="M58 53 Q57.5 38 61 25 L64 25 Q62 38 62.5 53 Z" fill={strokeMain} />
      <path d="M62 25 C55 19 47 20 42 24 C48 23 54 24 59 27 Z" fill={strokeMain} />
      <path d="M62 25 C55 16 49 14 45 15 C51 17 56 20 60 25 Z" fill={strokeMain} />
      <path d="M62 25 C61 16 57 12 53 10 C58 13 61 18 63 24 Z" fill={strokeMain} />
      <path d="M62 25 C67 17 73 15 78 17 C72 18 67 21 64 25 Z" fill={strokeMain} />
      <path d="M62 25 C69 21 76 23 80 28 C74 25 68 25 63 27 Z" fill={strokeMain} />

      {/* D-Pad */}
      <path d="M31 51 V63 M25 57 H37" stroke={strokeMain} strokeWidth="4.2" strokeLinecap="round" />

      {/* Analog Sticks */}
      <circle cx="46" cy="71" r="6" fill={innerFill} stroke={strokeMain} strokeWidth="3.6" />
      <circle cx="74" cy="71" r="6" fill={innerFill} stroke={strokeMain} strokeWidth="3.6" />

      {/* Face Buttons */}
      <circle cx="89" cy="50" r="2.7" fill={strokeMain} />
      <circle cx="95" cy="56" r="2.7" fill={strokeMain} />
      <circle cx="89" cy="62" r="2.7" fill={strokeMain} />
      <circle cx="83" cy="56" r="2.7" fill={strokeMain} />
    </svg>
  );
}

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  layout?: BrandLayout;
  variant?: BrandVariant;
  showText?: boolean;
  showSubtitle?: boolean;
  subtitle?: string;
  className?: string;
}

export default function BrandLogo({
  size = 'md',
  layout = 'horizontal',
  variant = 'light',
  showText = true,
  showSubtitle = false,
  subtitle = 'PLAYSTATION GAMES',
  className = '',
}: BrandLogoProps) {
  const iconSizes = {
    sm: layout === 'stacked' ? 'w-12 h-11' : 'w-9 h-8',
    md: layout === 'stacked' ? 'w-16 h-14' : 'w-11 h-10',
    lg: layout === 'stacked' ? 'w-20 h-18' : 'w-14 h-12',
  };

  const textSizes = {
    sm: 'text-sm sm:text-base',
    md: 'text-base sm:text-lg',
    lg: 'text-xl sm:text-2xl',
  };

  const isDark = variant === 'dark';

  if (layout === 'stacked') {
    return (
      <div className={`inline-flex flex-col items-center text-center gap-1.5 ${className}`}>
        <BrandMark variant={variant} className={`${iconSizes[size]} shrink-0`} />
        {showText && (
          <div className="flex flex-col items-center leading-tight">
            <span
              className={`${textSizes[size]} font-black tracking-[0.14em] uppercase ${
                isDark ? 'text-white' : 'text-[#0B2D5B]'
              }`}
            >
              Gamers Paradise
            </span>
            {showSubtitle && (
              <span
                className={`text-[9px] sm:text-[10px] font-bold tracking-[0.26em] uppercase mt-0.5 ${
                  isDark ? 'text-cyan-300' : 'text-[#0B2D5B]/75'
                }`}
              >
                {subtitle}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 whitespace-nowrap ${className}`}>
      <BrandMark variant={variant} className={`${iconSizes[size]} shrink-0`} />
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`${textSizes[size]} font-black tracking-wide uppercase ${
              isDark ? 'text-white' : 'text-[#0B2D5B]'
            }`}
          >
            Gamers Paradise
          </span>
          {showSubtitle && (
            <span
              className={`text-[8px] sm:text-[9px] font-extrabold tracking-[0.22em] uppercase mt-1 ${
                isDark ? 'text-cyan-300' : 'text-[#4B5563]'
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
