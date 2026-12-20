import { Check, ShoppingCart, MessageCircle, Crown, Sparkles, Repeat, Info, ChevronDown, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppOrderUrl } from '../utils/image';
import { useState } from 'react';

type PlanSelection = {
  duration: '3 Months' | '12 Months';
  access: 'PS5 Primary' | 'PS5 Secondary' | 'PS4 Primary';
};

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
  const [activeMobileTier, setActiveMobileTier] = useState<'extra' | 'deluxe'>('extra');
  const [showAccessGuide, setShowAccessGuide] = useState(false);
  const [expandedFeatures, setExpandedFeatures] = useState<Record<string, boolean>>({});

  const tiers = [
    {
      id: 'extra',
      name: 'PS Plus Extra',
      badge: 'Best Value',
      accentClass: 'bg-amber-400 text-gray-900',
      borderActive: 'border-amber-500 bg-amber-50/70',
      description:
        'Access hundreds of PS4 & PS5 Game Catalogue titles, online multiplayer, and monthly games.',
      features: [
        'Full PS Plus Game Catalogue (hundreds of PS4 & PS5 titles)',
        'Online Multiplayer Access & Cloud Storage',
        'Monthly Free PlayStation Games',
        'Instant QR Code Activation & 24/7 Support',
      ],
      pricing: psPlusData.extra,
      selection: extraSelection,
      setSelection: setExtraSelection,
    },
    {
      id: 'deluxe',
      name: 'PS Plus Deluxe',
      badge: 'Most Popular',
      accentClass: 'bg-gray-900 text-white',
      borderActive: 'border-gray-900 bg-[#F5F4EE]',
      description:
        'Everything in Extra plus Classics Catalogue, exclusive Game Trials, and full VIP PlayStation benefits.',
      features: [
        'Everything in PS Plus Extra Included',
        'Classics Catalogue (PS1, PS2, PSP & Remastered Hits)',
        'Time-Limited Game Trials for New Releases',
        'Play on Your Own Account (Primary) or Provided Account (Secondary)',
      ],
      pricing: psPlusData.deluxe,
      selection: deluxeSelection,
      setSelection: setDeluxeSelection,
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
                <h2 className="text-sm sm:text-xl font-black tracking-wide sm:tracking-widest text-[#1F2937] uppercase truncate">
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
          <h1 className="text-xl sm:text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-wider">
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
          <div className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-gray-900 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider shrink-0">
            Primary
          </div>
          <p className="text-[11px] sm:text-xs text-[#4B5563] leading-relaxed">
            <strong className="text-gray-900">Play from your own account:</strong> Keep your personal PSN ID, trophies, and saves while enjoying full PS Plus benefits.
          </p>
        </div>
        <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-3 sm:p-4 flex items-start gap-2.5 sm:gap-3 shadow-sm">
          <div className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-emerald-600 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider shrink-0">
            Secondary
          </div>
          <p className="text-[11px] sm:text-xs text-[#4B5563] leading-relaxed">
            <strong className="text-gray-900">Play from the given account:</strong> Enjoy the exact same PS Plus library at an even lower discounted price.
          </p>
        </div>
      </div>

      {/* Mobile / Tablet Tier Switcher (Prevents stacking 2 tall cards vertically) */}
      <div className="xl:hidden grid grid-cols-2 gap-1.5 p-1 bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl shadow-sm max-w-md mx-auto">
        {tiers.map((t) => {
          const active = activeMobileTier === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveMobileTier(t.id as 'extra' | 'deluxe')}
              className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                active ? 'bg-gray-900 text-white shadow' : 'text-[#4B5563] hover:text-gray-900'
              }`}
            >
              {t.name}
            </button>
          );
        })}
      </div>

      {/* PS Plus Extra & Deluxe Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 sm:gap-8 items-stretch">
        {tiers.map((tier) => {
          const { price, storePrice } = getPriceForSelection(tier.pricing, tier.selection);
          const savings = Math.max(0, storePrice - price);
          const planTitle = `${tier.name} - ${tier.selection.access} (${tier.selection.duration})`;
          const isMobileHidden = activeMobileTier !== tier.id;
          const featuresOpen = Boolean(expandedFeatures[tier.id]);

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
              className={`${isMobileHidden ? 'hidden xl:flex' : 'flex'} bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-md sm:shadow-lg flex-col justify-between space-y-4 sm:space-y-6`}
            >
              <div className="space-y-3.5 sm:space-y-5">
                {/* Tier Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
                      <span
                        className={`px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-widest ${tier.accentClass}`}
                      >
                        {tier.badge}
                      </span>
                      <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-emerald-100 text-emerald-700 text-[9px] sm:text-[10px] font-black uppercase tracking-wider">
                        Save ₹{savings.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-3xl font-black text-gray-900 uppercase tracking-wide">
                      {tier.name}
                    </h2>
                    <p className="hidden sm:block text-xs sm:text-sm text-[#4B5563] mt-1">{tier.description}</p>
                  </div>
                </div>

                {/* 3 Months | 12 Months Interactive Matrix */}
                <div className="bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl sm:rounded-2xl p-3 sm:p-5 space-y-2 sm:space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-[9px] sm:text-[11px] font-black uppercase tracking-wider text-[#6B7280] pb-1.5 sm:pb-2 border-b border-[#E5E7EB]">
                    <div>Access</div>
                    <div className="text-center">
                      3 Months
                      <div className="text-[8px] sm:text-[9px] text-red-400 line-through font-bold">
                        ₹{tier.pricing.storePrice3m.toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="text-center">
                      12 Months
                      <div className="text-[8px] sm:text-[9px] text-red-400 line-through font-bold">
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
                        <div className="text-[11px] sm:text-xs font-extrabold text-gray-900 uppercase tracking-wide">
                          {row.access}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            tier.setSelection({ duration: '3 Months', access: row.access })
                          }
                          className={`py-2 sm:py-2.5 px-1.5 sm:px-2 rounded-lg sm:rounded-xl border text-center font-black text-xs sm:text-sm transition-all cursor-pointer ${
                            is3mSelected
                              ? 'bg-gray-900 text-white border-gray-900 shadow-md scale-[1.02]'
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
                          className={`py-2 sm:py-2.5 px-1.5 sm:px-2 rounded-lg sm:rounded-xl border text-center font-black text-xs sm:text-sm transition-all cursor-pointer ${
                            is12mSelected
                              ? 'bg-gray-900 text-white border-gray-900 shadow-md scale-[1.02]'
                              : 'bg-white text-gray-900 border-[#E5E7EB] hover:border-gray-400'
                          }`}
                        >
                          ₹{row.price12m.toLocaleString('en-IN')}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Mobile Toggle for Benefits List */}
                <div className="sm:hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedFeatures((prev) => ({ ...prev, [tier.id]: !featuresOpen }))
                    }
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4B5563] hover:text-gray-900 cursor-pointer"
                  >
                    <span>{featuresOpen ? 'Hide Benefits' : "What's Included"}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${featuresOpen ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {/* Features List (Always shown on sm+, toggled on mobile) */}
                <div className={`${featuresOpen ? 'block' : 'hidden'} sm:block space-y-2 pt-1`}>
                  {tier.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2 text-[11px] sm:text-xs text-[#4B5563]">
                      <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Plan Summary & Actions */}
              <div className="pt-3.5 sm:pt-5 border-t border-[#E5E7EB] space-y-2.5 sm:space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-[#6B7280]">
                      {tier.selection.access} • {tier.selection.duration}
                    </div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-xl sm:text-3xl font-black text-gray-900">
                        ₹{price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[11px] sm:text-xs font-bold text-red-400 line-through">
                        ₹{storePrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500" />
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
                    className="py-2.5 sm:py-3.5 px-3 sm:px-4 rounded-xl sm:rounded-2xl bg-gray-900 hover:bg-gray-800 text-white font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 sm:gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>Add to Cart</span>
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 sm:py-3.5 px-3 sm:px-4 rounded-xl sm:rounded-2xl bg-[#25D366] hover:bg-[#128C7E] text-white font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 sm:gap-2 shadow-md transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>WhatsApp</span>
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
            <h2 className="text-sm sm:text-lg font-black uppercase tracking-wider sm:tracking-widest text-gray-900">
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
                        <h3 className="font-black text-gray-900 uppercase">{sub.name}</h3>
                        {sub.badge && (
                          <span className="text-[10px] font-bold text-emerald-600 uppercase">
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
                    className="w-full py-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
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
