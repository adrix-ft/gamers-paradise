import { X, ShieldCheck, Copyright, AlertTriangle, FileText, Info } from 'lucide-react';

interface FooterModalProps {
  type: 'discount' | 'privacy' | 'legal' | 'terms' | 'about' | 'rental_rules' | 'lifetime_rules' | null;
  onClose: () => void;
}

export default function FooterModal({ type, onClose }: FooterModalProps) {
  if (!type) return null;

  const getContent = () => {
    switch (type) {
      case 'rental_rules':
        return {
          title: 'Important Rules for Games Rent',
          icon: AlertTriangle,
          content: (
            <div className="space-y-3 text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              <div className="bg-[#F5F4EE] p-4 rounded-xl border border-[#E5E7EB] space-y-2.5">
                <p className="text-gray-900 font-semibold">
                  If you have taken a <strong>Primary Account</strong>, you must inform us when your rental period ends whether you want to <strong>extend</strong> or <strong>remove access</strong>.
                </p>
                <p>
                  <strong className="text-gray-900">Proper deletion video required:</strong> You are also required to share a proper deletion video (instructions will be provided).
                </p>
                <p className="text-red-700 font-bold">
                  DO NOT delete the account without informing us.
                </p>
              </div>

              <ul className="space-y-2.5 bg-[#FCFBF6] p-4 rounded-xl border border-[#E5E7EB]">
                <li>
                  <strong className="text-gray-900">Offline &amp; Online Games:</strong> Do not take offline and online games together. Inform us to return all online game accounts before taking offline games.
                </li>
                <li>
                  <strong className="text-gray-900">Last-Day Return:</strong> If you are not extending, you must contact us and remove access on the last day.
                </li>
                <li>
                  <strong className="text-gray-900">Traveling or selling your console?</strong> Inform us to remove access beforehand.
                </li>
                <li>
                  <strong className="text-gray-900">Compliance Notice:</strong> Any delay, misuse, or no-communication will result in discontinuation of getting further games in future.
                </li>
              </ul>
            </div>
          ),
        };

      case 'lifetime_rules':
        return {
          title: 'Important Rules for Lifetime Games',
          icon: ShieldCheck,
          content: (
            <div className="space-y-3 text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              <p className="text-gray-900 font-semibold">
                Please review these quick guidelines before getting started:
              </p>

              <div className="space-y-2.5">
                <div className="bg-[#F5F4EE] p-3.5 rounded-xl border border-[#E5E7EB]">
                  <h4 className="text-gray-900 font-bold text-xs uppercase tracking-wider mb-1">No Account Changes</h4>
                  <p className="text-xs">Do not modify anything on the account (email, PSN ID name, or any other account details).</p>
                </div>
                <div className="bg-[#F5F4EE] p-3.5 rounded-xl border border-[#E5E7EB]">
                  <h4 className="text-gray-900 font-bold text-xs uppercase tracking-wider mb-1">Console Resets</h4>
                  <p className="text-xs">Avoid resetting your console unnecessarily. If you plan to reset it, please inform us first.</p>
                </div>
                <div className="bg-[#F5F4EE] p-3.5 rounded-xl border border-[#E5E7EB]">
                  <h4 className="text-gray-900 font-bold text-xs uppercase tracking-wider mb-1">Platform Pricing</h4>
                  <p className="text-xs">PS4 and PS5 game prices are different.</p>
                </div>
                <div className="bg-[#F5F4EE] p-3.5 rounded-xl border border-[#E5E7EB]">
                  <h4 className="text-gray-900 font-bold text-xs uppercase tracking-wider mb-1">Sony PlayStation Terms of Service</h4>
                  <p className="text-xs">All games are subject to Sony PlayStation’s Terms of Service and usage policies. Any policy changes or violations may impact future account access or game availability. Gamers Paradise is not responsible for any such changes or their consequences.</p>
                </div>
                <div className="bg-[#F5F4EE] p-3.5 rounded-xl border border-[#E5E7EB]">
                  <h4 className="text-gray-900 font-bold text-xs uppercase tracking-wider mb-1">Upgrading from PS4 to PS5</h4>
                  <p className="text-xs">If you upgrade to a PS5, you will need to purchase the PS5 version separately. However, you can recover part of the cost by selling the game along with your PS4 console and adding that value toward your upgrade.</p>
                </div>
                <div className="bg-[#F5F4EE] p-3.5 rounded-xl border border-[#E5E7EB]">
                  <h4 className="text-gray-900 font-bold text-xs uppercase tracking-wider mb-1">Support for Next-Gen Consoles</h4>
                  <p className="text-xs">It may or may not be available depending on terms of usage set by Sony in future.</p>
                </div>
                <div className="bg-[#F5F4EE] p-3.5 rounded-xl border border-[#E5E7EB]">
                  <h4 className="text-gray-900 font-bold text-xs uppercase tracking-wider mb-1">No Returns or Exchanges</h4>
                  <p className="text-xs">Game exchanges and returns are not available. However, if you sell the game or want to gift it to someone else, our team will gladly help facilitate the transfer.</p>
                </div>
              </div>
            </div>
          ),
        };

      case 'terms':
        return {
          title: 'Terms & Conditions',
          icon: FileText,
          content: (
            <div className="space-y-4 text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              <p className="text-gray-900 font-semibold">
                Welcome to Gamers Paradise. By purchasing or renting from us, you agree to the following terms and usage guidelines:
              </p>

              <div className="bg-[#F5F4EE] p-4 rounded-xl border border-[#E5E7EB] space-y-2">
                <h4 className="text-gray-900 font-bold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" /> Platform License Durations
                </h4>
                <ul className="list-disc pl-5 space-y-1 text-xs">
                  <li><strong className="text-gray-900">PC Games:</strong> Provided with permanent access terms as specified per individual listing.</li>
                  <li><strong className="text-gray-900">PlayStation Games:</strong> Provided in multiple variants including Permanent, Primary Online, Primary Offline, and 1-Month Secondary Access. Please read the specific variant details on the game page before purchasing.</li>
                </ul>
              </div>

              <p>
                All digital product deliveries are verified upon purchase. Users are strictly prohibited from redistributing account credentials, modifying files, or attempting unauthorized resales. Violation of these terms will result in immediate termination of access without refund.
              </p>
            </div>
          )
        };

      case 'legal':
        return {
          title: 'Legal & Copyright Notice',
          icon: Copyright,
          content: (
            <div className="space-y-4 text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Disclaimer of Ownership:</strong> Gamers Paradise is an independent digital game rental facilitator. We do not claim ownership of any third-party intellectual properties.
                </span>
              </div>

              <p>
                All game titles, logos, cover arts, trademarks, and associated imagery displayed on this website are the sole property of their respective copyright holders and publishers, including but not limited to:
              </p>

              <div className="bg-[#F5F4EE] p-4 rounded-xl border border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#1F2937]">
                <div>• Sony Interactive Entertainment</div>
                <div>• Rockstar Games</div>
                <div>• Capcom Co., Ltd.</div>
                <div>• Electronic Arts (EA)</div>
                <div>• Ubisoft Entertainment</div>
                <div>• FromSoftware / Bandai Namco</div>
                <div>• Square Enix & Nintendo</div>
                <div>• Telltale Games & Others</div>
              </div>

              <p className="text-[11px]">
                All assets are used strictly for identification, promotional, and informational context under fair use principles to connect gamers with digital content.
              </p>
            </div>
          )
        };

      case 'privacy':
        return {
          title: 'Privacy Policy',
          icon: ShieldCheck,
          content: (
            <div className="space-y-4 text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              <p>
                Your privacy is vital to us. Gamers Paradise collects only necessary transaction details (such as contact handles and payment confirmations) required to deliver your game accounts or PS Plus access securely via WhatsApp or direct communication channels.
              </p>
              <p>
                We never store sensitive banking credentials or passwords on our servers. All information provided by customers remains confidential and is never sold or shared with external marketing third parties.
              </p>
            </div>
          )
        };

      case 'discount':
        return {
          title: 'Discount & Pricing Policy',
          icon: Info,
          content: (
            <div className="space-y-4 text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              <p>
                Prices and promotional discounts on Gamers Paradise are subject to change based on regional availability, publisher updates, and special seasonal events.
              </p>
              <p>
                Discounts marked with original price strikethroughs reflect promotional savings calculated directly against standard retail benchmarks at the time of catalog updates.
              </p>
            </div>
          )
        };

      case 'about':
        return {
          title: 'About Gamers Paradise',
          icon: Info,
          content: (
            <div className="space-y-4 text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              <p className="text-gray-900 font-semibold">
                Your trusted gateway to affordable, high-speed, next-gen PlayStation gaming.
              </p>
              <p>
                Gamers Paradise was built by gamers, for gamers. We bridge the gap between high-end entertainment and accessibility, ensuring quick verification, secure customer proofs, and seamless support for every title you play.
              </p>
            </div>
          )
        };

      default:
        return { title: '', icon: Info, content: null };
    }
  };

  const currentModal = getContent();
  const IconComponent = currentModal.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl shadow-2xl overflow-hidden text-gray-900 flex flex-col max-h-[85vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#F5F4EE] border-b border-[#E5E7EB]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#E5E7EB]/50 border border-[#D1D5DB]/30 text-[#1F2937]">
              <IconComponent className="w-4 h-4" />
            </div>
            <h3 className="text-base font-semibold tracking-wider uppercase">{currentModal.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#FCFBF6] hover:bg-[#E5E7EB] text-[#4B5563] hover:text-gray-900 transition-colors cursor-pointer border border-[#E5E7EB]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {currentModal.content}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F5F4EE] border-t border-[#E5E7EB] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-[#0B2D5B] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
