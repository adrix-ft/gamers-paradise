export type BrandVariant = 'light' | 'dark' | 'badge';
export type BrandLayout = 'horizontal' | 'stacked';

interface BrandMarkProps {
  variant?: BrandVariant;
  className?: string;
}

/** Cropped character mascot avatar variant for navbar, admin header, popups & compact spaces. */
export function BrandMark({ variant = 'light', className = 'w-10 h-10' }: BrandMarkProps) {
  const frameClass =
    variant === 'dark'
      ? 'ring-2 ring-white/25 shadow-md'
      : variant === 'badge'
      ? 'ring-1 ring-[#E5E7EB] shadow-sm bg-[#113C7A]'
      : 'ring-1 ring-[#0B2D5B]/15 shadow-xs bg-[#113C7A]';

  return (
    <img
      src="/assets/images/logo-avatar.jpg"
      alt="Gamers Paradise"
      decoding="async"
      className={`${className} rounded-xl object-cover object-center ${frameClass}`}
    />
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
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-14 h-14',
  };

  const fullBadgeSizes = {
    sm: 'w-20 h-20',
    md: 'w-28 h-28',
    lg: 'w-36 h-36',
  };

  const textSizes = {
    sm: 'text-sm sm:text-[15px]',
    md: 'text-base sm:text-lg',
    lg: 'text-xl sm:text-2xl',
  };

  const isDark = variant === 'dark';

  // Full logo badge variant (used on Admin Login, feature cards, etc.)
  if (layout === 'stacked') {
    return (
      <div className={`inline-flex flex-col items-center text-center gap-2 ${className}`}>
        <img
          src="/assets/images/logo-full.jpg"
          alt="Gamers Paradise Gaming"
          decoding="async"
          className={`${fullBadgeSizes[size]} rounded-2xl object-cover shadow-lg ring-1 ${
            isDark ? 'ring-white/20' : 'ring-[#0B2D5B]/15'
          }`}
        />
        {showSubtitle && (
          <span
            className={`text-[10px] font-medium tracking-[0.22em] uppercase ${
              isDark ? 'text-white/80' : 'text-[#4B5563]'
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    );
  }

  // Horizontal avatar + wordmark variant (used on Navbar, Footer, Mobile drawer)
  return (
    <div className={`inline-flex items-center gap-2.5 whitespace-nowrap ${className}`}>
      <BrandMark variant={variant} className={`${iconSizes[size]} shrink-0`} />
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`${textSizes[size]} font-bold tracking-wide uppercase ${
              isDark ? 'text-white' : 'text-[#0B2D5B]'
            }`}
          >
            Gamers Paradise
          </span>
          {showSubtitle && (
            <span
              className={`text-[8px] sm:text-[9px] font-medium tracking-[0.2em] uppercase mt-1 ${
                isDark ? 'text-pink-200' : 'text-[#4B5563]'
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
