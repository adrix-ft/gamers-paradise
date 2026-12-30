import { useState } from 'react';
import { Globe, ExternalLink, Code2, Lock } from 'lucide-react';
import ContactModal from './ContactModal';
import FooterModal from './FooterModal';
import BrandLogo from './BrandLogo';
import { useStore } from '../context/StoreContext';

export default function Footer() {
  const { setSelectedCategory, setShopOffersOnly, setShowAdminLogin } = useStore();
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<'discount' | 'privacy' | 'legal' | 'terms' | 'about' | 'rental_rules' | 'lifetime_rules' | null>(null);

  const navigateTo = (category: string) => {
    if (category === 'Shop Games') {
      setShopOffersOnly(false);
    }
    setSelectedCategory(category);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-6 sm:mt-16 border-t border-[#E5E7EB]/80 bg-[#F5F4EE] pt-5 sm:pt-10 pb-4 sm:pb-8 relative text-[#4B5563]">
      <div className="w-full mx-auto px-3 sm:px-6 lg:px-12 xl:px-24">
        {/* Compact Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-8 pb-4 sm:pb-8 border-b border-[#E5E7EB]/40 items-start">
          {/* Brand & Info (Cols 1-5) */}
          <div className="md:col-span-5 flex flex-col space-y-2 sm:space-y-3">
            <div>
              <BrandLogo size="sm" showSubtitle subtitle="PLAYSTATION GAMES" />
            </div>

            <p className="hidden sm:block text-xs text-[#4B5563] leading-relaxed max-w-sm">
              Your ultimate destination for PlayStation game rentals and PS Plus memberships. Instant QR login and guaranteed trust for PS4 &amp; PS5 gamers.
            </p>
          </div>

          {/* Useful Links & Customer Support (Cols 6-12) */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 text-[11px] sm:text-xs">
            {/* Useful Links */}
            <div className="flex flex-col space-y-1.5 sm:space-y-2.5">
              <span className="text-gray-900 font-bold uppercase tracking-wider text-[10px] sm:text-[11px]">
                Useful Links
              </span>
              <button
                onClick={() => navigateTo('Store')}
                className="text-left hover:text-gray-900 transition-colors bg-transparent border-none p-0 text-[#4B5563] cursor-pointer"
              >
                Home
              </button>
              <button
                onClick={() => navigateTo('Shop Games')}
                className="text-left hover:text-gray-900 transition-colors bg-transparent border-none p-0 text-[#4B5563] cursor-pointer"
              >
                Games on Rent
              </button>
              <button
                onClick={() => navigateTo('Subscriptions')}
                className="text-left hover:text-gray-900 transition-colors bg-transparent border-none p-0 text-[#4B5563] cursor-pointer"
              >
                PS Plus
              </button>
              <button
                onClick={() => navigateTo('How it Works')}
                className="text-left hover:text-gray-900 transition-colors bg-transparent border-none p-0 text-[#4B5563] cursor-pointer"
              >
                How it Works
              </button>
            </div>

            {/* Customer Support */}
            <div className="flex flex-col space-y-1.5 sm:space-y-2.5">
              <span className="text-gray-900 font-bold uppercase tracking-wider text-[10px] sm:text-[11px]">
                Support
              </span>
              <button
                onClick={() => setActiveModal('rental_rules')}
                className="text-left hover:text-gray-900 transition-colors bg-transparent border-none p-0 text-[#4B5563] cursor-pointer"
              >
                Rental Rules
              </button>
              <button
                onClick={() => setActiveModal('lifetime_rules')}
                className="text-left hover:text-gray-900 transition-colors bg-transparent border-none p-0 text-[#4B5563] cursor-pointer"
              >
                Lifetime Game Rules
              </button>
              <button
                onClick={() => setActiveModal('terms')}
                className="text-left hover:text-gray-900 transition-colors bg-transparent border-none p-0 text-[#4B5563] cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
              <button
                onClick={() => setActiveModal('privacy')}
                className="text-left hover:text-gray-900 transition-colors bg-transparent border-none p-0 text-[#4B5563] cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                onClick={() => navigateTo('Contact Us')}
                className="text-left hover:text-gray-900 transition-colors bg-transparent border-none p-0 text-[#4B5563] cursor-pointer"
              >
                Contact Us
              </button>
            </div>

            {/* Region / Language */}
            <div className="hidden sm:flex flex-col space-y-2.5">
              <span className="text-gray-900 font-bold uppercase tracking-wider text-[11px]">
                System
              </span>
              <div className="flex items-center gap-2 text-[#4B5563] hover:text-gray-900 transition-colors">
                <span className="w-3.5 h-2.5 bg-blue-600 rounded-sm relative overflow-hidden inline-block border border-[#D1D5DB]">
                  <span className="absolute top-0 left-0 w-1/3 h-1/3 bg-red-600" />
                </span>
                <span>English (INR)</span>
                <Globe className="w-3 h-3 opacity-70" />
              </div>
              <button
                onClick={() => setActiveModal('legal')}
                className="text-left hover:text-gray-900 transition-colors bg-transparent border-none p-0 text-[#4B5563] cursor-pointer"
              >
                Legal &amp; Copyright
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-4 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-center sm:text-left text-[10px] sm:text-[11px]">
          <div className="text-[#4B5563] font-medium">
            &copy; {new Date().getFullYear()} Gamers Paradise. All Rights Reserved.
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowAdminLogin(true)}
              className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg bg-[#FCFBF6]/80 border border-[#E5E7EB] hover:border-[#D1D5DB] hover:text-gray-900 text-[#4B5563] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Lock className="w-3 h-3" />
              <span>Admin</span>
            </button>

            <a
              href="https://github.com/adrix-ft"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg bg-[#FCFBF6]/80 border border-[#E5E7EB] hover:border-[#D1D5DB] transition-all flex items-center gap-2 group shadow-sm"
            >
              <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#F5F4EE] border border-[#E5E7EB] flex items-center justify-center text-[#1F2937]">
                <Code2 className="w-2.5 h-2.5" />
              </div>
              <div className="text-left">
                <div className="text-[7px] sm:text-[8px] uppercase tracking-wider text-[#4B5563]">
                  Created &amp; Managed by
                </div>
                <div className="text-[10px] sm:text-[11px] text-[#1F2937] font-bold flex items-center gap-1 group-hover:text-gray-900">
                  <span>Adarsh</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>

      <ContactModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} />
      <FooterModal type={activeModal} onClose={() => setActiveModal(null)} />
    </footer>
  );
}
