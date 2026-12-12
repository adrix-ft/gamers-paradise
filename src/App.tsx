import GlobalOverlays from './components/GlobalOverlays';
import WhatsAppPopup from './components/WhatsAppPopup';
import FloatingMobileCart from './components/FloatingMobileCart';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import FeaturesBanner from './components/FeaturesBanner';
import HomeSections from './components/HomeSections';
import { StoreProvider, useStore } from './context/StoreContext';
import { STORE_WHATSAPP_NUMBER } from './utils/image';
import { motion, AnimatePresence } from 'motion/react';
import { X, MessageCircle } from 'lucide-react';
import { useState, useEffect, lazy, Suspense } from 'react';

const loadShopGames = () => import('./components/ShopGames');
const loadSubscriptions = () => import('./components/Subscriptions');
const loadHowItWorks = () => import('./components/HowItWorks');
const loadContactUs = () => import('./components/ContactUs');
const loadFooter = () => import('./components/Footer');
const loadCartDrawer = () => import('./components/CartDrawer');
const loadVideoModal = () => import('./components/VideoModal');
const loadProofSection = () => import('./components/ProofSection');
const loadAdminDashboard = () => import('./components/AdminDashboard');
const loadAdminLogin = () => import('./components/AdminLogin');
const loadGameDetailsView = () => import('./components/GameDetailsView');
const loadCustomBundleBuilder = () => import('./components/CustomBundleBuilder');

const ShopGames = lazy(loadShopGames);
const Subscriptions = lazy(loadSubscriptions);
const HowItWorks = lazy(loadHowItWorks);
const ContactUs = lazy(loadContactUs);
const Footer = lazy(loadFooter);
const CartDrawer = lazy(loadCartDrawer);
const VideoModal = lazy(loadVideoModal);
const ProofSection = lazy(loadProofSection);
const AdminDashboard = lazy(loadAdminDashboard);
const AdminLogin = lazy(loadAdminLogin);
const GameDetailsView = lazy(loadGameDetailsView);
const CustomBundleBuilder = lazy(loadCustomBundleBuilder);

function FloatingWhatsApp() {
  const { isCartOpen } = useStore();
  
  if (isCartOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[9999] flex flex-col items-end gap-3 pointer-events-none">
      <AnimatePresence>
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="hidden sm:block bg-[#FCFBF6] text-[#1F2937] text-[11px] font-bold py-2.5 px-4 rounded-2xl shadow-xl border border-[#E5E7EB] pointer-events-auto"
          >
            Didn't find your game? <br/>
            <span className="text-gray-900">Ask us here!</span>
          </motion.div>
      </AnimatePresence>

      <a
        href={`https://wa.me/${STORE_WHATSAPP_NUMBER}?text=Hey,%20I%20didn't%20find%20what%20I%20was%20looking%20for.%20Can%20you%20help?`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="w-11 h-11 sm:w-14 sm:h-14 bg-[#25D366] hover:bg-[#128C7E] text-gray-900 rounded-full flex items-center justify-center shadow-[0_4px_20px_rgba(37,211,102,0.4)] transition-transform hover:scale-110 pointer-events-auto"
      >
        <MessageCircle className="w-5 h-5 sm:w-7 sm:h-7" />
      </a>
    </div>
  );
}

function AppContent() {
  const { selectedCategory, setSelectedCategory, isAdmin, catalogLoaded, setShowAdminLogin } = useStore();
  const [selectedProofImage, setSelectedProofImage] = useState<string | null>(null);

  useEffect(() => {
    // Open admin login if URL is /owner
    if (window.location.pathname === '/owner') {
      setShowAdminLogin(true);
    }

    // Prefetch all lazy components in the background after initial render
    const prefetchComponents = () => {
      loadShopGames();
      loadSubscriptions();
      loadHowItWorks();
      loadContactUs();
      loadFooter();
      loadCartDrawer();
      loadVideoModal();
      loadProofSection();
      loadAdminDashboard();
      loadAdminLogin();
      loadGameDetailsView();
      loadCustomBundleBuilder();
    };

    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(prefetchComponents, { timeout: 2000 });
    } else {
      setTimeout(prefetchComponents, 2000);
    }
  }, []);

  // If Admin is logged in, show Dashboard but KEEP the Overlays so Toasts work!
  if (isAdmin) {
    return (
      <Suspense fallback={<div className="h-screen bg-[#F5F4EE] flex items-center justify-center"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>}>
        <AdminDashboard />
        <GlobalOverlays />
      </Suspense>
    );
  }

  // Removed navLinks as we only have PC, PS, Proofs now
  return (
    <div className="bg-[#F5F4EE] text-[#1F2937] min-h-screen font-sans selection:bg-[#E5E7EB] selection:text-[#1F2937] overflow-x-clip relative">
      {/* GLOBAL BLINK LOADING BAR */}
      {!catalogLoaded && (
        <div className="fixed top-0 left-0 right-0 h-1 z-[999999] bg-[#F5F4EE] overflow-hidden">
          <div className="h-full bg-emerald-500 rounded-full animate-blink-bar" />
        </div>
      )}

      <Navbar />

      {/* Main Content Area */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedCategory}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Suspense fallback={<div className="h-[50vh] flex items-center justify-center"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>}>
            {selectedCategory === 'Store' && (
              <>
                <Hero />
                <main className="w-full mx-auto px-3 sm:px-6 lg:px-12 xl:px-24 space-y-5 sm:space-y-10 md:space-y-14 py-3 sm:py-6 md:py-10 relative z-10">
                  <FeaturesBanner />
                  <HomeSections />
                </main>
              </>
            )}

            {selectedCategory === 'Shop Games' && (
              <main className="w-full relative z-10">
                <ShopGames />
              </main>
            )}

            {selectedCategory === 'How it Works' && (
              <main className="w-full relative z-10">
                <HowItWorks />
              </main>
            )}

            {selectedCategory === 'Proofs' && (
              <main className="w-full relative z-10">
                <ProofSection onSelectImage={setSelectedProofImage} />
              </main>
            )}

            {selectedCategory === 'Contact Us' && (
              <main className="w-full relative z-10">
                <ContactUs />
              </main>
            )}

            {selectedCategory === 'Custom Bundle' && (
              <main className="w-full relative z-10">
                <CustomBundleBuilder />
              </main>
            )}

            {selectedCategory.startsWith('Game: ') && (
              <main className="w-full relative z-10">
                <GameDetailsView gameTitle={selectedCategory.replace('Game: ', '')} />
              </main>
            )}

            {selectedCategory === 'Subscriptions' && (
              <main className="w-full relative z-10">
                <Subscriptions />
              </main>
            )}
          </Suspense>
        </motion.div>
      </AnimatePresence>

      <Suspense fallback={null}>
        <Footer />
        <CartDrawer />
        <AdminLogin />
        <VideoModal />
      </Suspense>

      {/* LIGHTBOX FOR PROOF IMAGES */}
      {selectedProofImage && (
        <div 
          onClick={() => setSelectedProofImage(null)}
          className="fixed inset-0 z-[99999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 overflow-y-auto cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="relative max-w-3xl w-full bg-[#FCFBF6] rounded-2xl border border-[#D1D5DB] shadow-[0_0_50px_rgba(0,0,0,0.9)] p-3 my-auto cursor-default"
          >
            <button 
              onClick={() => setSelectedProofImage(null)}
              className="absolute -top-4 -right-4 z-50 bg-[#F5F4EE] hover:bg-[#E5E7EB] text-gray-900 p-2.5 rounded-full border border-[#D1D5DB] shadow-2xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img 
              src={selectedProofImage} 
              alt="Enlarged Proof" 
              className="w-full h-auto max-h-[82vh] object-contain rounded-xl block mx-auto"
            />
          </div>
        </div>
      )}
      
      {/* FLOATING MOBILE CART */}
      <FloatingMobileCart />

      {/* GLOBAL TOAST & CONFIRM OVERLAYS */}
      <GlobalOverlays />

      {/* FLOATING WHATSAPP BUTTON */}
      <FloatingWhatsApp />

      {/* WHATSAPP POPUP */}
      <WhatsAppPopup />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
