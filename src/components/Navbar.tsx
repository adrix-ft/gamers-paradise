import {
  Search,
  ShoppingCart,
  Check,
  X,
  MessageCircle,
  Clock,
  Menu,
  Home,
  Gamepad2,
  Repeat,
  BookOpen,
  ShieldCheck,
  Phone,
  FileSpreadsheet,
} from 'lucide-react';
import { useStore, Game, matchesPlatform, isGameAvailable } from '../context/StoreContext';
import { formatRupeeAmount } from '../utils/offers';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { LIVE_SHEET_URL, STORE_WHATSAPP_DISPLAY, STORE_WHATSAPP_NUMBER } from '../utils/image';
import BrandLogo from './BrandLogo';
import GameCoverImage from './GameCoverImage';

export const SteamIcon = ({ className }: { className?: string }) => (
  <div className={`flex items-center gap-1 ${className}`}>
    <svg viewBox="0 0 24 24" className="w-[1em] h-[1em] fill-current" xmlns="http://www.w3.org/2000/svg">
      <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z" />
    </svg>
    <span className="font-semibold tracking-widest">STEAM</span>
  </div>
);

export const PSIcon = ({ className }: { className?: string }) => (
  <div className={`flex items-center gap-1 ${className}`}>
    <svg viewBox="0 9.2 24 5.6" className="fill-current" style={{ height: '0.8em', width: 'auto' }} xmlns="http://www.w3.org/2000/svg">
      <path d="M10.4499 14.56905a1.38287 1.38287 0 001.38287-1.38287v-2.37841a.83315.83315 0 01.83416-.83315h2.68403a.03732.03732 0 00.03631-.03732V9.4612a.03631.03631 0 00-.0363-.0363H12.1172a1.38287 1.38287 0 00-1.38388 1.38286v2.38043a.83416.83416 0 01-.83315.83415H7.25347a.03631.03631 0 00-.03631.03632v.47608a.03631.03631 0 00.03631.03631zm6.04488-3.21156V9.4612a.03631.03631 0 01.0363-.0363h7.30772a.03732.03732 0 01.03732.0363v.47609a.03833.03833 0 01-.03732.03732h-6.20929a.03631.03631 0 00-.0363.03631v1.2356a.3954.3954 0 00.3964.39741h4.62267a1.46457 1.46457 0 010 2.9251h-6.0812a.03631.03631 0 01-.0363-.0363v-.47407a.03631.03631 0 01.0363-.03632h5.53047a.91586.91586 0 10-.00706-1.8307h-4.72656a.83315.83315 0 01-.83315-.83416m-10.84608.28645a.83466.83466 0 000-1.66932H.03654a.03732.03732 0 01-.03632-.03732V9.4612a.03631.03631 0 01.03632-.0363h6.1528a1.38388 1.38388 0 010 2.76673H1.9328a.83315.83315 0 00-.83315.83416v1.51299a.03631.03631 0 01-.03631.0363H.03654a.03631.03631 0 01-.03632-.04034v-1.51298a1.38287 1.38287 0 011.38388-1.37783Z" />
    </svg>
    <span className="font-bold opacity-50">/</span>
    <svg viewBox="0 9.2 24 5.6" className="fill-current" style={{ height: '0.8em', width: 'auto' }} xmlns="http://www.w3.org/2000/svg">
      <path d="M12.302 13.18v-2.387c0-.486.227-.834.712-.834h2.99c.017 0 .035-.018.035-.036v-.475c0-.004 0-.008-.003-.012h-3.66c-.792.1-1.18.653-1.18 1.357v2.386c0 .482-.233.831-.71.831H7.332c-.018 0-.036.012-.036.036v.475c0 .02.01.035.023.04h3.584c.933-.025 1.393-.62 1.393-1.385zM.024 14.564h1.05a.042.042 0 00.025-.04v-1.52c0-.487.275-.823.676-.823h4.323c.974 0 1.445-.6 1.445-1.384 0-.705-.386-1.257-1.18-1.357H.006c0 .003-.006.005-.006.01v.475c0 .024.013.036.037.036h5.697c.484 0 .712.35.712.833 0 .484-.227.836-.712.836H1.226c-.7 0-1.226.592-1.226 1.373v1.519c0 .02.01.036.028.04zm15.998-.55h5.738c.017 0 .03.012.03.024v.483c0 .024.017.036.035.036h1.035c.018 0 .036-.01.036-.036v-.475c0-.018.02-.036.04-.036h1.028c.024 0 .036-.018.036-.036v-.484c0-.018-.01-.036-.035-.036h-1.03c-.02 0-.037-.017-.037-.035V9.96c0-.283-.104-.463-.28-.523h-.3a1.153 1.153 0 00-.303.132l-6.18 3.815c-.24.15-.323.318-.263.445.048.104.185.182.454.182zm.895-.637l4.79-2.961c.03-.024.09-.018.09.048v2.961c0 .018-.016.036-.034.036h-4.817c-.04 0-.06-.012-.065-.024-.006-.024.005-.042.036-.06z" />
    </svg>
  </div>
);

export default function Navbar() {
  const { cart, setIsCartOpen, selectedCategory, setSelectedCategory, catalog, setShopOffersOnly } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileSearchFocused, setIsMobileSearchFocused] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const cartItemCount = cart.length;

  const navItems = [
    { id: 'Store', label: 'Home', icon: Home },
    { id: 'Shop Games', label: 'Shop Games', icon: Gamepad2 },
    { id: 'Subscriptions', label: 'PS Plus Membership', icon: Repeat },
    { id: 'How it Works', label: 'How it Works', icon: BookOpen },
    { id: 'Proofs', label: 'Reviews & Proofs', icon: ShieldCheck },
    { id: 'Contact Us', label: 'Contact Us', icon: Phone },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (desktopSearchRef.current && !desktopSearchRef.current.contains(target)) {
        setIsSearchOpen(false);
      }
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(target)) {
        setIsMobileSearchFocused(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setIsMobileSearchFocused(false);
        setIsSidebarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isSearchOpen]);

  // Lock background page scroll while slide-out menu is open so scrolling never overlaps navbar/logo
  useEffect(() => {
    if (!isSidebarOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isSidebarOpen]);

  const searchResults = useMemo(() => {
    const sourceList = catalog.filter(
      game => isGameAvailable(game) && !game.categories?.some(cat => cat.toLowerCase() === 'bundles') && matchesPlatform(game.categories, 'PS')
    );
    if (!searchQuery.trim()) {
      return sourceList.filter(game => game.showInHero || game.onSale).slice(0, 6);
    }
    return sourceList
      .filter(game => game.title.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 8);
  }, [catalog, searchQuery]);

  const navigateTo = (id: string) => {
    if (id === 'Shop Games') {
      setShopOffersOnly(false);
    }
    setSelectedCategory(id);
    setIsSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectGame = (game: Game) => {
    setSelectedCategory('Game: ' + game.title);
    setSearchQuery('');
    setIsSearchOpen(false);
    setIsMobileSearchFocused(false);
  };

  const renderSearchDropdownBody = () => (
    <div className="max-h-[60vh] sm:max-h-[380px] overflow-y-auto p-2 space-y-1">
      {!searchQuery && searchResults.length > 0 && (
        <div className="px-3 py-1.5 text-[10px] font-semibold text-[#6B7280] uppercase tracking-widest">
          Popular Suggestions
        </div>
      )}

      {searchResults.length > 0 ? (
        searchResults.map(game => {
          const inCart = cart.some(item => item.title === game.title);
          return (
            <div
              key={game.title}
              onClick={() => handleSelectGame(game)}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F5F4EE] transition-all cursor-pointer group/item border border-transparent hover:border-[#E5E7EB]"
            >
              <div className="w-11 h-14 rounded-lg overflow-hidden shrink-0 border border-[#E5E7EB] bg-[#F5F4EE]">
                <GameCoverImage
                  title={game.title}
                  customCoverUrl={game.customCoverUrl}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="text-xs sm:text-sm font-bold text-[#1F2937] group-hover/item:text-gray-900 truncate uppercase">
                  {game.title}
                </h4>
                <p className="text-xs font-semibold text-[#0B2D5B] mt-1 whitespace-nowrap">
                  {formatRupeeAmount(game.rentPrice || game.price)}
                  <span className="text-[10px] font-normal text-[#6B7280]">/month</span>
                </p>
              </div>

              <span className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E5E7EB] group-hover/item:bg-gray-900 group-hover/item:text-white text-[10px] font-bold uppercase tracking-wider text-gray-900 transition-colors">
                {inCart ? <Check className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                <span>{inCart ? 'In Cart' : 'View'}</span>
              </span>
            </div>
          );
        })
      ) : (
        <div className="p-6 text-center space-y-3">
          <p className="text-[#1F2937] text-xs font-bold uppercase tracking-wide">
            Didn&apos;t find your game?
          </p>
          <p className="text-[#4B5563] text-[11px] leading-relaxed">
            No titles found matching &ldquo;{searchQuery}&rdquo;. Ask us directly and we&apos;ll get it for you!
          </p>
          <a
            href={`https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
              `Hey, I am looking for a game not found in your store: "${searchQuery}"`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-lg"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Ask on WhatsApp</span>
          </a>
        </div>
      )}
    </div>
  );

  return (
    <>
      <nav className="sticky top-0 z-50 bg-[#F5F4EE]/95 backdrop-blur-2xl border-b border-[#E5E7EB]/80 shadow-sm">
        {/* ================= MOBILE TOP BAR (< lg) ================= */}
        <div className="lg:hidden">
          {/* Centered Brand Strip */}
          <div className="py-2 px-4 border-b border-[#E5E7EB]/60 flex items-center justify-center">
            <button
              type="button"
              onClick={() => navigateTo('Store')}
              className="cursor-pointer"
            >
              <BrandLogo size="sm" showSubtitle subtitle="PLAYSTATION GAMES" />
            </button>
          </div>

          {/* Hamburger + Search Pill + Cart Row */}
          <div className="px-3 py-2.5 flex items-center gap-2.5" ref={mobileSearchRef}>
            {/* Left Sidebar Menu Button */}
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="w-10 h-10 rounded-full bg-[#FCFBF6] border border-[#E5E7EB] text-[#1F2937] hover:border-[#D1D5DB] flex items-center justify-center shrink-0 shadow-xs cursor-pointer"
            >
              <Menu className="w-4.5 h-4.5" />
            </button>

            {/* Center Search Pill */}
            <div className="relative flex-1 flex items-center bg-[#FCFBF6] border border-[#E5E7EB] rounded-full pl-3.5 pr-1.5 py-1 shadow-inner">
              <input
                type="text"
                placeholder="Search for games..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsMobileSearchFocused(true)}
                className="w-full bg-transparent text-xs font-medium text-gray-900 placeholder:text-[#6B7280] focus:outline-none pr-2"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="w-7 h-7 rounded-full bg-[#E5E7EB] text-gray-700 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsMobileSearchFocused(true)}
                  aria-label="Search"
                  className="w-7 h-7 rounded-full bg-[#0B2D5B] text-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Right Cart Button */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open cart"
              className="relative w-10 h-10 rounded-full bg-[#FCFBF6] border border-[#E5E7EB] text-[#1F2937] hover:border-[#D1D5DB] flex items-center justify-center shrink-0 shadow-xs cursor-pointer"
            >
              <ShoppingCart className="w-4.5 h-4.5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#0B2D5B] text-white text-[10px] font-semibold w-4.5 h-4.5 rounded-full flex items-center justify-center shadow border border-[#F5F4EE]">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* Mobile Search Results Dropdown */}
            <AnimatePresence>
              {isMobileSearchFocused && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-3 right-3 mt-1.5 bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl shadow-2xl overflow-hidden z-[100]"
                >
                  {renderSearchDropdownBody()}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ================= DESKTOP NAVBAR (lg+) ================= */}
        <div className="hidden lg:flex w-full mx-auto px-6 lg:px-10 xl:px-20 h-[68px] items-center justify-between gap-4">
          {/* Left: Gamers Paradise Logo */}
          <div
            className="cursor-pointer shrink-0 group flex items-center"
            onClick={() => navigateTo('Store')}
          >
            <BrandLogo
              size="sm"
              showSubtitle
              subtitle="PLAYSTATION GAMES"
              className="group-hover:opacity-85 transition-opacity"
            />
          </div>

          {/* Center: Clean Spacious Navigation Links */}
          <div className="flex items-center justify-center gap-1 xl:gap-2 flex-1 min-w-0">
            {navItems.map(item => {
              const isActive = selectedCategory === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigateTo(item.id)}
                  className={`px-3.5 xl:px-4 py-2 rounded-xl text-xs xl:text-[13px] font-semibold tracking-wide whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#E5E7EB] text-[#0B2D5B] font-semibold shadow-xs'
                      : 'text-[#4B5563] hover:text-gray-900 hover:bg-[#FCFBF6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Right: Circular Search & Cart */}
          <div className="flex items-center gap-2.5 shrink-0" ref={desktopSearchRef}>
            <button
              type="button"
              onClick={() => setIsSearchOpen(prev => !prev)}
              aria-label="Search games"
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all cursor-pointer shadow-xs ${
                isSearchOpen
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-[#FCFBF6] border-[#E5E7EB] text-[#4B5563] hover:text-gray-900 hover:border-[#D1D5DB]'
              }`}
            >
              {isSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open cart"
              className="relative w-10 h-10 rounded-full bg-[#FCFBF6] border border-[#E5E7EB] text-[#4B5563] hover:text-gray-900 hover:border-[#D1D5DB] flex items-center justify-center transition-all cursor-pointer shadow-xs group"
            >
              <ShoppingCart className="w-4 h-4 group-hover:scale-110 transition-transform" />
              {cartItemCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 bg-[#0B2D5B] text-white text-[10px] font-semibold w-4.5 h-4.5 rounded-full flex items-center justify-center shadow border border-[#F5F4EE]"
                >
                  {cartItemCount}
                </motion.span>
              )}
            </button>

            {/* Desktop Search Dropdown */}
            <AnimatePresence>
              {isSearchOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="absolute top-full right-6 lg:right-10 xl:right-20 mt-2 w-[420px] bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl shadow-2xl overflow-hidden z-[100]"
                >
                  <div className="p-3 border-b border-[#E5E7EB] flex items-center gap-2 bg-[#F5F4EE]/70">
                    <Search className="w-4 h-4 text-gray-500 ml-1 shrink-0" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search PlayStation games..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-transparent text-sm font-medium text-gray-900 placeholder:text-gray-500 focus:outline-none py-1"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="text-gray-400 hover:text-gray-900 p-1 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {renderSearchDropdownBody()}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>

      {/* ================= SLIDE-OUT SIDEBAR MENU DRAWER ================= */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isSidebarOpen && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setIsSidebarOpen(false)}
                  className="fixed inset-0 bg-black/55 backdrop-blur-xs z-[99990]"
                />

                {/* Drawer */}
                <motion.aside
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'tween', duration: 0.26, ease: [0.25, 1, 0.5, 1] }}
                  className="fixed top-0 left-0 h-dvh w-[290px] max-w-[85vw] bg-[#F5F4EE] border-r border-[#E5E7EB] z-[99995] flex flex-col shadow-2xl overscroll-contain"
                >
                  {/* Drawer Header */}
                  <div className="p-4 sm:p-5 border-b border-[#E5E7EB] flex items-center justify-between bg-[#FCFBF6] shrink-0">
                    <div onClick={() => navigateTo('Store')} className="cursor-pointer">
                      <BrandLogo size="sm" showSubtitle subtitle="PLAYSTATION GAMES" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsSidebarOpen(false)}
                      aria-label="Close navigation menu"
                      className="p-2 rounded-full bg-[#F5F4EE] border border-[#E5E7EB] text-[#4B5563] hover:text-gray-900 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Navigation Links */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
                    {navItems.map(item => {
                      const Icon = item.icon;
                      const isActive = selectedCategory === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => navigateTo(item.id)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer text-left ${
                            isActive
                              ? 'bg-[#0B2D5B] text-white shadow-sm'
                              : 'text-[#1F2937] hover:bg-[#FCFBF6] border border-transparent hover:border-[#E5E7EB]'
                          }`}
                        >
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-300' : 'text-[#4B5563]'}`} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Drawer Footer Links */}
                  <div className="p-4 border-t border-[#E5E7EB] bg-[#FCFBF6] space-y-2.5 shrink-0">
                    <a
                      href={LIVE_SHEET_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#F5F4EE] border border-[#E5E7EB] text-[#1F2937] text-xs font-bold uppercase tracking-wider hover:bg-[#E5E7EB] transition-colors"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      <span>Live Availability Sheet</span>
                    </a>
                    <a
                      href={`https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                        'Hey Gamers Paradise, I need some help!'
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#25D366] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#1ebe5d] transition-colors shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp ({STORE_WHATSAPP_DISPLAY})</span>
                    </a>
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
