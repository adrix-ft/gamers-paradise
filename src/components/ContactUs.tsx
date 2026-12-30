import { useState, type MouseEvent, type FormEvent } from 'react';
import {
  MessageCircle,
  Instagram,
  FileSpreadsheet,
  Users,
  ArrowUpRight,
  Copy,
  Check,
  Send,
} from 'lucide-react';
import {
  LIVE_SHEET_URL,
  STORE_COMMUNITY_URL,
  STORE_INSTAGRAM_HANDLE,
  STORE_INSTAGRAM_URL,
  STORE_WHATSAPP_DISPLAY,
  STORE_WHATSAPP_NUMBER,
  buildWhatsAppOrderUrl,
} from '../utils/image';

export default function ContactUs() {
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopyPhone = async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(STORE_WHATSAPP_DISPLAY);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    const text = message.trim() || 'Hey Gamers Paradise, I need help with a game rental.';
    window.open(buildWhatsAppOrderUrl(text), '_blank', 'noopener,noreferrer');
  };

  const channels = [
    {
      label: 'WhatsApp',
      value: STORE_WHATSAPP_DISPLAY,
      href: `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
        'Hey Gamers Paradise, I need some help!'
      )}`,
      icon: MessageCircle,
      hasCopy: true,
    },
    {
      label: 'Instagram',
      value: `@${STORE_INSTAGRAM_HANDLE}`,
      href: STORE_INSTAGRAM_URL,
      icon: Instagram,
    },
    {
      label: 'Game Catalogue (Real-Time Availability)',
      value: 'View Google Sheet',
      href: LIVE_SHEET_URL,
      icon: FileSpreadsheet,
    },
    {
      label: 'Community for Updates on Offers',
      value: 'Join WhatsApp Community',
      href: STORE_COMMUNITY_URL,
      icon: Users,
    },
  ];

  return (
    <section className="relative w-full min-h-[calc(100dvh-112px)] lg:min-h-[calc(100dvh-68px)] py-6 sm:py-10 lg:py-12 px-3 sm:px-6 lg:px-12 xl:px-24 overflow-hidden flex items-center">
      {/* Responsive Background Images (Desktop Widescreen + Mobile Portrait) */}
      <div
        className="md:hidden absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/assets/images/contact-bg-mobile.jpg')" }}
      />
      <div
        className="hidden md:block absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/assets/images/contact-bg.jpg')" }}
      />
      {/* Subtle Contrast Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/15 to-black/35" />

      <div className="relative z-10 max-w-5xl w-full mx-auto bg-[#0F1B2D]/22 backdrop-blur-[3px] border border-white/25 rounded-2xl sm:rounded-3xl p-4 sm:p-8 lg:p-10 shadow-[0_8px_32px_rgba(0,0,0,0.3)] space-y-5 sm:space-y-8">
        {/* Minimalist Page Title */}
        <div className="space-y-1 sm:space-y-1.5 border-b border-white/20 pb-3 sm:pb-6">
          <h1 className="text-xl sm:text-3xl font-bold text-white uppercase tracking-wider drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
            Contact Us
          </h1>
          <p className="hidden sm:block text-sm text-white/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
            Reach out directly on WhatsApp, follow us on Instagram, or check live game availability.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-0 items-stretch">
          {/* Quick Channels First on Mobile (Compact 2x2 Tiles -> Stacked Directory on Desktop) */}
          <div className="lg:order-2 lg:col-span-6 lg:pl-8 grid grid-cols-2 lg:grid-cols-1 gap-2 lg:gap-0 lg:divide-y lg:divide-white/15">
            {channels.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/5 lg:bg-transparent border border-white/15 lg:border-0 rounded-xl lg:rounded-none flex items-center justify-between gap-2.5 sm:gap-4 p-3 lg:px-3 lg:py-4 hover:bg-white/10 transition-colors group lg:first:pt-1 lg:last:pb-1"
                >
                  <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/12 border border-white/20 flex items-center justify-center text-white shrink-0">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5 drop-shadow-sm" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] sm:text-[11px] font-medium uppercase tracking-wider text-white/80 truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                        {item.label}
                      </p>
                      <p className="text-xs sm:text-base font-bold text-white truncate mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]">
                        {item.value}
                      </p>
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-2 shrink-0">
                    {item.hasCopy && (
                      <button
                        type="button"
                        onClick={handleCopyPhone}
                        title="Copy number"
                        className="p-2 rounded-lg bg-white/12 hover:bg-white/25 border border-white/20 text-white transition-colors cursor-pointer"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-emerald-300" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    )}
                    <ArrowUpRight className="w-4 h-4 text-white/80 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all drop-shadow-sm" />
                  </div>
                </a>
              );
            })}
          </div>

          {/* Direct Message Box */}
          <form
            onSubmit={handleSend}
            className="lg:order-1 lg:col-span-6 lg:pr-8 lg:border-r lg:border-white/20 flex flex-col justify-between gap-3 sm:gap-5 border-t border-white/15 pt-5 lg:border-t-0 lg:pt-1"
          >
            <div className="space-y-3 sm:space-y-5">
              <div className="space-y-0.5 sm:space-y-1">
                <h2 className="text-sm sm:text-base font-bold text-white uppercase tracking-wider drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]">
                  Send a Message
                </h2>
                <p className="hidden sm:block text-xs text-white/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                  Your message opens directly in WhatsApp ({STORE_WHATSAPP_DISPLAY}).
                </p>
              </div>

              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message, game title, or question..."
                className="w-full bg-white/10 border border-white/25 rounded-xl p-3 sm:p-4 text-xs sm:text-sm text-white placeholder:text-white/75 focus:outline-none focus:border-white/60 resize-none shadow-inner"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 sm:py-3.5 px-5 rounded-xl bg-white/95 hover:bg-white text-gray-900 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg"
            >
              <Send className="w-4 h-4" />
              <span>Message on WhatsApp</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
