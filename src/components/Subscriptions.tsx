import {
  Check,
  ShoppingCart,
  MessageCircle,
  Crown,
  Repeat,
  Info,
  ChevronDown,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppOrderUrl } from '../utils/image';
import { useState } from 'react';

type PlanSelection = {
  duration: '3 Months' | '12 Months';
  access: 'PS5 Primary' | 'PS5 Secondary' | 'PS4 Primary';
};

interface BenefitRow {
  label: string;
  bold?: boolean;
  icon: 'gift' | 'multiplayer' | 'discount' | 'content' | 'cloud' | 'shareplay' | 'catalogue' | 'ubisoft' | 'classics' | 'trials';
}

const EXTRA_BENEFITS: BenefitRow[] = [
  { label: 'Monthly games', icon: 'gift' },
  { label: 'Online multiplayer', icon: 'multiplayer' },
  { label: 'Exclusive discounts', icon: 'discount' },
  { label: 'Exclusive content', icon: 'content' },
  { label: 'Cloud storage', icon: 'cloud' },
  { label: 'Share Play', icon: 'shareplay' },
  { label: 'Game Catalogue', icon: 'catalogue', bold: true },
  { label: 'Ubisoft+ Classics', icon: 'ubisoft', bold: true },
];

const DELUXE_BENEFITS: BenefitRow[] = [
  ...EXTRA_BENEFITS.map((b) => ({ ...b, bold: false })),
  { label: 'Classics Catalogue', icon: 'classics', bold: true },
  { label: 'Game trials', icon: 'trials', bold: true },
];

/** Exact custom SVG icons matching the official PlayStation Plus tier comparison card */
function PsPlusBenefitIcon({ icon }: { icon: BenefitRow['icon'] }) {
  const cls = 'w-6 h-6 shrink-0';
  switch (icon) {
    case 'gift':
      // Gift box + small controller overlay
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path d="M8.5 5.2C7.4 5.2 6.8 4.4 7.2 3.6c.4-.8 1.7-.7 2.5.4l1.1 1.4H8.5Zm7 0c1.1 0 1.7-.8 1.3-1.6-.4-.8-1.7-.7-2.5.4l-1.1 1.4h2.3Z" fill="#111111" />
          <rect x="4" y="6" width="16" height="3.2" rx="0.8" fill="#111111" />
          <path d="M5.2 10h5.6v9.5H6.4a1.2 1.2 0 0 1-1.2-1.2V10Zm7.8 0h5.8v3.1h-2.1c-.9 0-1.6.3-2.2.9L13 15.6V10Z" fill="#111111" />
          <path d="M12.2 18.2c.2-1.6 1.1-2.5 2.4-2.5h4.1c1.3 0 2.2.9 2.4 2.5l.2 1.5c.1.7-.5 1.3-1.2 1.3-.5 0-.9-.2-1.2-.6l-.8-1h-3l-.8 1c-.3.4-.7.6-1.2.6-.7 0-1.3-.6-1.2-1.3l.3-1.5Z" fill="#111111" stroke="#FFFFFF" strokeWidth="1" />
          <circle cx="15" cy="17.6" r="0.65" fill="#FFFFFF" />
          <circle cx="18.3" cy="17.6" r="0.65" fill="#FFFFFF" />
        </svg>
      );

    case 'multiplayer':
      // Two people silhouettes + small globe
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <circle cx="8.2" cy="6.8" r="2.6" fill="#111111" />
          <circle cx="14.2" cy="7.6" r="2.2" fill="#111111" />
          <path d="M3.2 17.6c0-3.2 2.2-5.3 5-5.3 2.5 0 4.4 1.6 4.9 4.2l-.3 1.1H3.2Z" fill="#111111" />
          <path d="M11.6 12.1c.7-.5 1.6-.8 2.6-.8 2.2 0 3.9 1.3 4.5 3.2" fill="#111111" />
          <circle cx="17.4" cy="16.8" r="4.2" fill="#FFFFFF" stroke="#111111" strokeWidth="1.6" />
          <ellipse cx="17.4" cy="16.8" rx="1.9" ry="4.2" stroke="#111111" strokeWidth="1.1" />
          <path d="M13.5 16.8h7.8M14.3 14.5h6.2M14.3 19.1h6.2" stroke="#111111" strokeWidth="0.9" />
        </svg>
      );

    case 'discount':
      // Tilted black price tag with white %
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path d="M12.6 3.3 20.7 11.4a1.6 1.6 0 0 1 0 2.3l-7 7a1.6 1.6 0 0 1-2.3 0L3.3 12.6V4.9c0-.9.7-1.6 1.6-1.6h7.7Z" fill="#111111" />
          <circle cx="7.4" cy="7.4" r="1.2" fill="#FFFFFF" />
          <path d="M14.8 10.6 9.8 15.6" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="10.7" cy="11.2" r="1" fill="#FFFFFF" />
          <circle cx="14" cy="14.9" r="1" fill="#FFFFFF" />
        </svg>
      );

    case 'content':
      // Framed picture/content card + gold PlayStation Plus '+'
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <rect x="2.5" y="4.5" width="16" height="12.5" rx="1.6" fill="#FFFFFF" stroke="#111111" strokeWidth="1.8" />
          <circle cx="7.1" cy="8.5" r="1.4" fill="#111111" />
          <path d="M4.2 15.4 8.6 11l2.8 2.8 2.3-2.2 3.1 3.8H4.2Z" fill="#111111" />
          {/* 3D Gold PS Plus '+' */}
          <path d="M17.4 11.3h2.6v3.1h3.1v2.6H20v3.1h-2.6V17h-3.1v-2.6h3.1v-3.1Z" fill="#D9A400" transform="translate(0.5 0.6)" />
          <path d="M17.2 11.1h2.6v3.1h3.1v2.6h-3.1v3.1h-2.6v-3.1h-3.1v-2.6h3.1v-3.1Z" fill="#FFD100" />
        </svg>
      );

    case 'cloud':
      // Solid black cloud + gold PlayStation Plus '+'
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path d="M7 16.8h10.2a3.6 3.6 0 0 0 .5-7.16A5.2 5.2 0 0 0 7.9 8.1a3.8 3.8 0 0 0-4.3 3.75A3.95 3.95 0 0 0 7 16.8Z" fill="#111111" />
          <path d="M17.3 12.2h2.4v2.8h2.8v2.4h-2.8v2.8h-2.4v-2.8h-2.8V15h2.8v-2.8Z" fill="#D9A400" transform="translate(0.5 0.6)" />
          <path d="M17.1 12h2.4v2.8h2.8v2.4h-2.8V20h-2.4v-2.8h-2.8v-2.4h2.8V12Z" fill="#FFD100" />
        </svg>
      );

    case 'shareplay':
      // Two paired controllers with curved arrow underneath
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <path d="M2.2 10.6c.2-1.9 1.3-3 2.9-3h3.2c1.6 0 2.7 1.1 2.9 3l.3 2.5c.1.9-.6 1.6-1.4 1.6-.6 0-1.1-.3-1.4-.8l-.7-1.1H5.4l-.7 1.1c-.3.5-.8.8-1.4.8-.8 0-1.5-.7-1.4-1.6l.3-2.5Z" fill="#111111" />
          <circle cx="5" cy="9.9" r="0.7" fill="#FFFFFF" />
          <circle cx="8.4" cy="9.9" r="0.7" fill="#FFFFFF" />
          <path d="M12.8 10.6c.2-1.9 1.3-3 2.9-3h3.2c1.6 0 2.7 1.1 2.9 3l.3 2.5c.1.9-.6 1.6-1.4 1.6-.6 0-1.1-.3-1.4-.8l-.7-1.1h-2.6l-.7 1.1c-.3.5-.8.8-1.4.8-.8 0-1.5-.7-1.4-1.6l.3-2.5Z" fill="#111111" />
          <circle cx="15.6" cy="9.9" r="0.7" fill="#FFFFFF" />
          <circle cx="19" cy="9.9" r="0.7" fill="#FFFFFF" />
          <path d="M6.4 16.5c1.8 1.9 4 2.8 6.4 2.8 2 0 3.7-.7 5.2-2.1" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M16 16.9h2.4v2.4" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'catalogue':
      // Front game box + vertical stacked spines
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <rect x="2.4" y="4.8" width="9.8" height="14.4" rx="1.2" fill="#111111" />
          <circle cx="5.4" cy="12" r="1.2" fill="#FFFFFF" />
          <path d="M7.5 10.2h2.2l.8 4.4H6.7l.8-4.4Z" fill="#FFFFFF" opacity="0.9" />
          <rect x="13.8" y="4.8" width="2" height="14.4" rx="0.6" fill="#111111" />
          <rect x="16.9" y="4.8" width="2" height="14.4" rx="0.6" fill="#111111" />
          <rect x="20" y="4.8" width="1.9" height="14.4" rx="0.6" fill="#111111" />
        </svg>
      );

    case 'ubisoft':
      // Clean official-style U+ square badge
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="#FFFFFF" stroke="#111111" strokeWidth="2.1" />
          <path d="M6.8 8.3v4.4c0 2.1 1.4 3.4 3.3 3.4s3.3-1.3 3.3-3.4V8.3" stroke="#111111" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16.6 8.3v4.2M14.5 10.4h4.2" stroke="#111111" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    case 'classics':
      // Dark rounded square with crisp PlayStation △ ○ × □ symbols
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="#111111" />
          <path d="M7.6 5.6 10 9.8H5.2L7.6 5.6Z" stroke="#FFFFFF" strokeWidth="1.35" strokeLinejoin="round" />
          <circle cx="16.4" cy="7.8" r="2.1" stroke="#FFFFFF" strokeWidth="1.35" />
          <path d="M5.7 14.3 9.5 18.1M9.5 14.3 5.7 18.1" stroke="#FFFFFF" strokeWidth="1.45" strokeLinecap="round" />
          <rect x="14.4" y="14.2" width="4" height="4" stroke="#FFFFFF" strokeWidth="1.35" />
        </svg>
      );

    case 'trials':
      // Controller + stopwatch dial + gold PlayStation Plus '+'
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="none" aria-hidden="true">
          <circle cx="12.5" cy="7.6" r="4.1" fill="#FFFFFF" stroke="#111111" strokeWidth="1.6" />
          <path d="M12.5 5.4v2.3l1.6 1" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11 2.6h3" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M3 13.6c.2-1.8 1.2-2.9 2.7-2.9h4c1.5 0 2.5 1.1 2.7 2.9l.3 2.6c.1.9-.6 1.6-1.4 1.6-.6 0-1-.3-1.3-.8l-.6-1.1H6l-.6 1.1c-.3.5-.7.8-1.3.8-.8 0-1.5-.7-1.4-1.6l.3-2.6Z" fill="#111111" />
          <circle cx="5.7" cy="12.9" r="0.65" fill="#FFFFFF" />
          <circle cx="9.2" cy="12.9" r="0.65" fill="#FFFFFF" />
          <path d="M17.3 12.2h2.5v2.9h2.9v2.5h-2.9v2.9h-2.5v-2.9h-2.9v-2.5h2.9v-2.9Z" fill="#D9A400" transform="translate(0.5 0.6)" />
          <path d="M17.1 12h2.5v2.9h2.9v2.5h-2.9v2.9h-2.5v-2.9h-2.9v-2.5h2.9V12Z" fill="#FFD100" />
        </svg>
      );
  }
}

interface SubscriptionsProps {
  embedded?: boolean;
}

export default function Subscriptions({ embedded = false }: SubscriptionsProps) {
  const { addToCart, psPlusData, subscriptions, setSelectedCategory } = useStore();

  const [extraSelection, setExtraSelection] = useState<PlanSelection>({
    duration: '12 Months',
    access: 'PS5 Primary',
  });
  const [deluxeSelection, setDeluxeSelection] = useState<PlanSelection>({
    duration: '12 Months',
    access: 'PS5 Primary',
  });
  const [selectedCustomPricing, setSelectedCustomPricing] = useState<Record<string, number>>({});
  const [activeMobileTier, setActiveMobileTier] = useState<'extra' | 'deluxe'>('deluxe');
  const [showAccessGuide, setShowAccessGuide] = useState(false);
  const [expandedFeatures, setExpandedFeatures] = useState<Record<string, boolean>>({});
  const [expandedDesktopExtras, setExpandedDesktopExtras] = useState<Record<string, boolean>>({});

  const tiers = [
    {
      id: 'deluxe',
      name: 'PS Plus Deluxe',
      shortName: 'DELUXE',
      subtitle: 'Experience all the benefits',
      isDeluxe: true,
      bannerClass: 'bg-[#1F1F1F] shadow-md',
      titleClass: 'text-[#FFC900]',
      subtitleClass: 'text-white/90',
      benefits: DELUXE_BENEFITS,
      pricing: psPlusData.deluxe,
      selection: deluxeSelection,
      setSelection: setDeluxeSelection,
    },
    {
      id: 'extra',
      name: 'PS Plus Extra',
      shortName: 'EXTRA',
      subtitle: 'Discover hundreds of games',
      isDeluxe: false,
      bannerClass: 'bg-[#FFC900] shadow-md',
      titleClass: 'text-[#111111]',
      subtitleClass: 'text-[#1F1F1F]/90',
      benefits: EXTRA_BENEFITS,
      pricing: psPlusData.extra,
      selection: extraSelection,
      setSelection: setExtraSelection,
    },
  ];

  const getPriceForSelection = (
    pricing: typeof psPlusData.extra,
    sel: PlanSelection
  ): { price: number; storePrice: number } => {
    const is3m = sel.duration === '3 Months';
    const storePrice = is3m ? pricing.storePrice3m : pricing.storePrice12m;
    if (sel.access === 'PS5 Primary') {
      return { price: is3m ? pricing.ps5Primary3m : pricing.ps5Primary12m, storePrice };
    }
    if (sel.access === 'PS5 Secondary') {
      return { price: is3m ? pricing.ps5Secondary3m : pricing.ps5Secondary12m, storePrice };
    }
    return { price: is3m ? pricing.ps4Primary3m : pricing.ps4Primary12m, storePrice };
  };

  return (
    <div
      className={
        embedded
          ? 'w-full space-y-5 sm:space-y-8'
          : 'w-full mx-auto px-3 sm:px-6 lg:px-12 xl:px-24 py-5 sm:py-10 md:py-16 space-y-5 sm:space-y-12'
      }
    >
      {/* Header */}
      {embedded ? (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-1 sm:w-1.5 h-5 sm:h-7 bg-amber-500 rounded-full shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0" />
                <h2 className="text-sm sm:text-xl font-bold tracking-wide sm:tracking-widest text-[#1F2937] uppercase truncate">
                  PS Plus &amp; Subscriptions
                </h2>
              </div>
              <p className="hidden sm:block text-xs text-[#6B7280] font-medium mt-0.5">
                Extra &amp; Deluxe memberships for PS5 &amp; PS4 at massive store savings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAccessGuide((prev) => !prev)}
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#FCFBF6] border border-[#E5E7EB] text-[10px] font-bold text-[#4B5563] cursor-pointer"
            >
              <Info className="w-3 h-3 text-emerald-600" />
              <span>{showAccessGuide ? 'Hide Info' : 'Info'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Subscriptions');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-full bg-[#FCFBF6] hover:bg-gray-900 text-gray-900 hover:text-white border border-[#D1D5DB] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all shadow-xs cursor-pointer group shrink-0"
            >
              <span>View Plans</span>
              <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center space-y-2 sm:space-y-3">
          <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FCFBF6] border border-[#E5E7EB] text-[#1F2937] text-xs font-bold uppercase tracking-wider shadow-sm">
            <Crown className="w-3.5 h-3.5 text-amber-500" />
            <span>PlayStation Plus Membership</span>
          </div>
          <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 uppercase tracking-wider">
            PS Plus Extra &amp; Deluxe
          </h1>
          <p className="hidden sm:block text-[#4B5563] text-xs sm:text-sm max-w-2xl">
            Choose between <strong>3 Months</strong> and <strong>12 Months</strong> plans for PS5 Primary, PS5 Secondary, or PS4 Primary at massive savings compared to the official PlayStation Store.
          </p>

          {/* Mobile Info Pill Trigger */}
          <button
            type="button"
            onClick={() => setShowAccessGuide((prev) => !prev)}
            className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FCFBF6] border border-[#E5E7EB] text-[11px] font-bold text-[#4B5563] hover:text-gray-900 cursor-pointer"
          >
            <Info className="w-3.5 h-3.5 text-emerald-600" />
            <span>{showAccessGuide ? 'Hide Primary vs Secondary' : 'Primary vs Secondary Info'}</span>
          </button>
        </div>
      )}

      {/* Primary vs Secondary Note (Always on md+, toggled via button on mobile) */}
      <div className={`${showAccessGuide ? 'grid' : 'hidden'} md:grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 max-w-4xl mx-auto`}>
        <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-3 sm:p-4 flex items-start gap-2.5 sm:gap-3 shadow-sm">
          <div className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-gray-900 text-white text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider shrink-0">
            Primary
          </div>
          <p className="text-[11px] sm:text-xs text-[#4B5563] leading-relaxed">
            <strong className="text-gray-900">Play from your own account:</strong> Keep your personal PSN ID, trophies, and saves while enjoying full PS Plus benefits.
          </p>
        </div>
        <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-3 sm:p-4 flex items-start gap-2.5 sm:gap-3 shadow-sm">
          <div className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-emerald-600 text-white text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider shrink-0">
            Secondary
          </div>
          <p className="text-[11px] sm:text-xs text-[#4B5563] leading-relaxed">
            <strong className="text-gray-900">Play from the given account:</strong> Enjoy the exact same PS Plus library at an even lower discounted price.
          </p>
        </div>
      </div>

      {/* Mobile / Tablet Tier Switcher (Prevents stacking 2 tall cards vertically) */}
      <div className="xl:hidden grid grid-cols-2 gap-1 p-1 bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl shadow-sm max-w-md mx-auto">
        {tiers.map((t) => {
          const active = activeMobileTier === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveMobileTier(t.id as 'extra' | 'deluxe')}
              className={`py-2 px-2.5 sm:py-2.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                active ? 'bg-gray-900 text-white shadow' : 'text-[#4B5563] hover:text-gray-900'
              }`}
            >
              {t.name}
            </button>
          );
        })}
      </div>

      {/* PS Plus Extra & Deluxe Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 sm:gap-8 items-start">
        {tiers.map((tier) => {
          const { price, storePrice } = getPriceForSelection(tier.pricing, tier.selection);
          const savings = Math.max(0, storePrice - price);
          const planTitle = `${tier.name} - ${tier.selection.access} (${tier.selection.duration})`;
          const isMobileHidden = activeMobileTier !== tier.id;
          const featuresOpen = Boolean(expandedFeatures[tier.id]);
          const extrasOpen = Boolean(expandedDesktopExtras[tier.id]);
          const hasOverflowBenefits = tier.benefits.length > EXTRA_BENEFITS.length;
          const visibleCountCollapsed = EXTRA_BENEFITS.length - 1; // 7 rows + 1 "View more" row = exact match to 8 rows
          const hiddenCount = tier.benefits.length - visibleCountCollapsed;

          const rows: Array<{
            access: 'PS5 Primary' | 'PS5 Secondary' | 'PS4 Primary';
            price3m: number;
            price12m: number;
          }> = [
            {
              access: 'PS5 Primary',
              price3m: tier.pricing.ps5Primary3m,
              price12m: tier.pricing.ps5Primary12m,
            },
            {
              access: 'PS5 Secondary',
              price3m: tier.pricing.ps5Secondary3m,
              price12m: tier.pricing.ps5Secondary12m,
            },
            {
              access: 'PS4 Primary',
              price3m: tier.pricing.ps4Primary3m,
              price12m: tier.pricing.ps4Primary12m,
            },
          ];

          const whatsappUrl = buildWhatsAppOrderUrl(
            `Hi! I want to order *${tier.name}*\n• Plan: ${tier.selection.access}\n• Duration: ${tier.selection.duration}\n• Price: ₹${price} (Store Price: ₹${storePrice})\n\nPlease share QR login details.`
          );

          return (
            <div
              key={tier.id}
              className={`${isMobileHidden ? 'hidden xl:flex' : 'flex'} bg-white border border-[#E5E7EB] rounded-2xl sm:rounded-3xl p-3 sm:p-5 shadow-md sm:shadow-lg flex-col justify-between space-y-4 sm:space-y-5`}
            >
              <div className="space-y-4 sm:space-y-5">
                {/* Official PlayStation Plus Styled Header Banner */}
                <div className={`rounded-xl sm:rounded-2xl px-4 py-3 sm:px-6 sm:py-5 flex items-start justify-between gap-2.5 sm:gap-3 ${tier.bannerClass}`}>
                  <div>
                    <h2 className={`text-lg sm:text-2xl font-bold uppercase tracking-wide leading-tight ${tier.titleClass}`}>
                      {tier.shortName}
                    </h2>
                    <p className={`text-[11px] sm:text-[13px] font-medium mt-0.5 sm:mt-1 ${tier.subtitleClass}`}>
                      {tier.subtitle}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                      tier.isDeluxe
                        ? 'bg-[#FFC900] text-[#111111]'
                        : 'bg-[#1F1F1F] text-[#FFC900]'
                    }`}
                  >
                    Save ₹{savings.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Mobile Toggle for Benefits List */}
                <div className="sm:hidden px-1">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedFeatures((prev) => ({ ...prev, [tier.id]: !featuresOpen }))
                    }
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#374151] hover:text-gray-900 cursor-pointer"
                  >
                    <span>{featuresOpen ? 'Hide Benefits' : `View ${tier.benefits.length} Benefits`}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${featuresOpen ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {/* Official Styled Benefits List with Icons & Right Checkmarks */}
                <div className={`${featuresOpen ? 'block' : 'hidden'} sm:block px-2 sm:px-3 divide-y divide-[#F3F4F6]`}>
                  {tier.benefits.map((item, idx) => {
                    const hideOnDesktop = hasOverflowBenefits && !extrasOpen && idx >= visibleCountCollapsed;
                    return (
                      <div
                        key={item.label}
                        className={`${hideOnDesktop ? 'flex sm:hidden' : 'flex'} items-center justify-between gap-2.5 sm:gap-3 py-1.5 sm:py-2.5`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-6 h-6 flex items-center justify-center shrink-0">
                            <PsPlusBenefitIcon icon={item.icon} />
                          </span>
                          <span
                            className={`text-xs sm:text-[13px] truncate ${
                              item.bold ? 'font-semibold text-[#111111]' : 'font-medium text-[#374151]'
                            }`}
                          >
                            {item.label}
                          </span>
                        </div>
                        <Check className="w-4 h-4 text-[#111111] shrink-0" strokeWidth={2.5} />
                      </div>
                    );
                  })}

                  {/* Desktop/Tablet "View more" row matching exact height of the 8th benefit row so both boxes align */}
                  {hasOverflowBenefits && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedDesktopExtras((prev) => ({
                          ...prev,
                          [tier.id]: !extrasOpen,
                        }))
                      }
                      className="hidden sm:flex w-full items-center justify-between gap-2.5 sm:gap-3 py-1.5 sm:py-2.5 text-left hover:bg-[#F9FAFB] rounded-lg transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-md bg-[#FFC900]/20 text-[#111111] text-[10px] font-bold flex items-center justify-center shrink-0">
                          {extrasOpen ? '−' : `+${hiddenCount}`}
                        </span>
                        <span className="text-xs sm:text-[13px] font-semibold text-[#0B2D5B] truncate">
                          {extrasOpen
                            ? 'Show less'
                            : `View ${hiddenCount} more (incl. Classics & Trials)`}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#0B2D5B] shrink-0 transition-transform ${
                          extrasOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  )}
                </div>

                {/* 3 Months | 12 Months Interactive Matrix */}
                <div className="bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl sm:rounded-2xl p-3 sm:p-4 space-y-2 sm:space-y-2.5">
                  <div className="grid grid-cols-3 gap-2 text-[9px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] pb-1.5 sm:pb-2 border-b border-[#E5E7EB]">
                    <div>Access</div>
                    <div className="text-center">
                      3 Months
                      <div className="text-[8px] sm:text-[9px] text-gray-400 line-through font-normal">
                        ₹{tier.pricing.storePrice3m.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="text-center">
                      12 Months
                      <div className="text-[8px] sm:text-[9px] text-gray-400 line-through font-normal">
                        ₹{tier.pricing.storePrice12m.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  {rows.map((row) => {
                    const is3mSelected =
                      tier.selection.access === row.access &&
                      tier.selection.duration === '3 Months';
                    const is12mSelected =
                      tier.selection.access === row.access &&
                      tier.selection.duration === '12 Months';

                    return (
                      <div key={row.access} className="grid grid-cols-3 gap-1.5 sm:gap-2 items-center">
                        <div className="text-[11px] sm:text-xs font-semibold text-gray-900 uppercase tracking-wide">
                          {row.access}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            tier.setSelection({ duration: '3 Months', access: row.access })
                          }
                          className={`py-2 sm:py-2.5 px-1.5 sm:px-2 rounded-lg sm:rounded-xl border text-center font-semibold text-xs sm:text-sm transition-all cursor-pointer ${
                            is3mSelected
                              ? tier.isDeluxe
                                ? 'bg-[#1F1F1F] text-[#FFC900] border-[#1F1F1F] shadow-md scale-[1.02]'
                                : 'bg-[#FFC900] text-[#111111] border-[#EAB308] shadow-md scale-[1.02]'
                              : 'bg-white text-gray-900 border-[#E5E7EB] hover:border-gray-400'
                          }`}
                        >
                          ₹{row.price3m.toLocaleString('en-IN')}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            tier.setSelection({ duration: '12 Months', access: row.access })
                          }
                          className={`py-2 sm:py-2.5 px-1.5 sm:px-2 rounded-lg sm:rounded-xl border text-center font-semibold text-xs sm:text-sm transition-all cursor-pointer ${
                            is12mSelected
                              ? tier.isDeluxe
                                ? 'bg-[#1F1F1F] text-[#FFC900] border-[#1F1F1F] shadow-md scale-[1.02]'
                                : 'bg-[#FFC900] text-[#111111] border-[#EAB308] shadow-md scale-[1.02]'
                              : 'bg-white text-gray-900 border-[#E5E7EB] hover:border-gray-400'
                          }`}
                        >
                          ₹{row.price12m.toLocaleString('en-IN')}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Selected Plan Summary & Actions */}
              <div className="pt-3.5 sm:pt-5 border-t border-[#E5E7EB] space-y-2.5 sm:space-y-3">
                <div>
                  <div className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-widest text-[#6B7280]">
                    {tier.selection.access} • {tier.selection.duration}
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-xl sm:text-3xl font-bold text-gray-900">
                      ₹{price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] sm:text-xs font-normal text-gray-400 line-through">
                      ₹{storePrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <button
                    onClick={() =>
                      addToCart({
                        title: planTitle,
                        price: `${price}Rs`,
                        originalPrice: `${storePrice}Rs`,
                        onSale: true,
                        categories: ['Subscriptions', tier.selection.access.includes('PS4') ? 'PS4' : 'PS5'],
                        description: `${tier.name} (${tier.selection.access} • ${tier.selection.duration})`,
                      })
                    }
                    className="py-2.5 sm:py-3.5 px-3 sm:px-4 rounded-xl sm:rounded-2xl bg-gray-900 hover:bg-gray-800 text-white font-semibold text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 sm:gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>Add to Cart</span>
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 sm:py-3.5 px-2 sm:px-4 rounded-xl sm:rounded-2xl bg-[#25D366] hover:bg-[#128C7E] text-white font-semibold text-[10px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1 sm:gap-2 shadow-md transition-all whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    <span>Order on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Additional Custom Subscriptions from Admin/Database (if any) */}
      {subscriptions.length > 0 && (
        <div className="space-y-4 sm:space-y-6 pt-2 sm:pt-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-1 sm:w-1.5 h-4 sm:h-5 bg-gray-900 rounded-full" />
            <h2 className="text-sm sm:text-lg font-bold uppercase tracking-wider sm:tracking-widest text-gray-900">
              Other Subscriptions
            </h2>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 hide-scrollbar -mx-3 px-3 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible">
            {subscriptions.map((sub) => {
              const currentPricingIdx = selectedCustomPricing[sub.id] || 0;
              const currentPricingArray = Array.isArray(sub.pricing) ? sub.pricing : [];
              const currentPricing = currentPricingArray[currentPricingIdx] || {
                duration: 'Standard',
                price: 'N/A',
              };
              const featureList = Array.isArray(sub.details) ? sub.details : [];

              return (
                <div
                  key={sub.id}
                  className="w-[78vw] sm:w-[320px] md:w-auto shrink-0 snap-start bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl sm:rounded-3xl p-4 sm:p-6 flex flex-col justify-between shadow-sm space-y-3 sm:space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#F5F4EE] border border-[#E5E7EB] flex items-center justify-center overflow-hidden">
                        {sub.logoUrl ? (
                          <img src={sub.logoUrl} alt={sub.name} className="w-full h-full object-cover" />
                        ) : (
                          <Repeat className="w-6 h-6 text-gray-500" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 uppercase">{sub.name}</h3>
                        {sub.badge && (
                          <span className="text-[10px] font-medium text-emerald-600 uppercase">
                            {sub.badge}
                          </span>
                        )}
                      </div>
                    </div>

                    {sub.description && (
                      <p className="text-xs text-[#4B5563]">{sub.description}</p>
                    )}

                    <div className="space-y-2">
                      {currentPricingArray.map((p, idx) => (
                        <button
                          key={idx}
                          onClick={() =>
                            setSelectedCustomPricing((prev) => ({ ...prev, [sub.id]: idx }))
                          }
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                            currentPricingIdx === idx
                              ? 'bg-gray-900 text-white border-gray-900'
                              : 'bg-[#F5F4EE] text-gray-900 border-[#E5E7EB]'
                          }`}
                        >
                          <span>{p.duration}</span>
                          <span>{p.price}</span>
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      {featureList.map((f, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-[#4B5563]">
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      addToCart({
                        title: `${sub.name} - ${currentPricing.duration}`,
                        price: currentPricing.price,
                        originalPrice: currentPricing.originalPrice,
                        categories: ['Subscriptions'],
                        customCoverUrl: sub.logoUrl || undefined,
                        description: sub.description || featureList.join(', '),
                      })
                    }
                    className="w-full py-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart - {currentPricing.price}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
