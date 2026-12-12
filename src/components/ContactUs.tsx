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
    <section className="relative w-full min-h-[calc(100vh-80px)] sm:min-h-[calc(100vh-120px)] py-6 sm:py-12 md:py-16 px-3 sm:px-6 lg:px-12 xl:px-24 overflow-hidden flex items-center">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/assets/images/contact-bg.jpg')" }}
      />
      {/* Light Contrast Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/50" />

      <div className="relative z-10 max-w-5xl w-full mx-auto space-y-4 sm:space-y-10">
        {/* Minimalist Page Title */}
        <div className="space-y-1 sm:space-y-2 border-b border-white/20 pb-3 sm:pb-6">
          <h1 className="text-xl sm:text-3xl font-black text-white uppercase tracking-wider drop-shadow">
            Contact Us
          </h1>
          <p className="hidden sm:block text-sm text-white/90 drop-shadow-sm">
            Reach out directly on WhatsApp, follow us on Instagram, or check live game availability.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 items-start">
          {/* Quick Channels First on Mobile (Compact 2x2 Tiles -> Stacked Directory on Desktop) */}
          <div className="lg:order-2 lg:col-span-6 grid grid-cols-2 lg:grid-cols-1 gap-2 lg:gap-0 lg:bg-[#0B1220]/65 lg:backdrop-blur-sm lg:border lg:border-white/25 lg:rounded-2xl lg:divide-y lg:divide-white/15 overflow-hidden lg:shadow-[0_8px_32px_rgba(0,0,0,0.35)]">
            {channels.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#0B1220]/65 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none border border-white/20 lg:border-0 rounded-xl lg:rounded-none flex items-center justify-between gap-2.5 sm:gap-4 p-3 sm:p-6 hover:bg-white/10 transition-colors group"
                >
                  <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white shrink-0">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] sm:text-[11px] font-bold uppercase tracking-wider text-white/70 truncate">
                        {item.label}
                      </p>
                      <p className="text-xs sm:text-base font-bold text-white truncate mt-0.5">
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
                        className="p-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white transition-colors cursor-pointer"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-emerald-300" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    )}
                    <ArrowUpRight className="w-4 h-4 text-white/70 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                </a>
              );
            })}
          </div>

          {/* Direct Message Box */}
          <form
            onSubmit={handleSend}
            className="lg:order-1 lg:col-span-6 bg-[#0B1220]/65 backdrop-blur-sm border border-white/25 rounded-2xl p-4 sm:p-8 space-y-3 sm:space-y-5 shadow-[0_8px_32px_rgba(0,0,0,0.35)]"
          >
            <div className="space-y-0.5 sm:space-y-1">
              <h2 className="text-sm sm:text-base font-black text-white uppercase tracking-wider">
                Send a Message
              </h2>
              <p className="hidden sm:block text-xs text-white/75">
                Your message opens directly in WhatsApp ({STORE_WHATSAPP_DISPLAY}).
              </p>
            </div>

            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message, game title, or question..."
              className="w-full bg-white/10 border border-white/20 rounded-xl p-3 sm:p-4 text-xs sm:text-sm text-white placeholder:text-white/60 focus:outline-none focus:border-white/50 resize-none"
            />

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
