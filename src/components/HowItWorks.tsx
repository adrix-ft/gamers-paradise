import { useState, useRef, useEffect, type MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  QrCode,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Gamepad2,
  Play,
  Pause,
  Volume2,
  VolumeX,
  X,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

function CleanShortPlayer({ videoId, title }: { videoId: string; title: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    setIsPlaying(false);
    setIsMuted(false);
  }, [videoId]);

  const sendCommand = (func: string) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args: [] }),
      '*'
    );
  };

  const toggleMute = (e: MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    sendCommand(nextMuted ? 'mute' : 'unMute');
  };

  const handleStop = () => {
    setIsPlaying(false);
    setIsMuted(false);
  };

  return (
    <div className="w-full max-w-[280px] sm:max-w-[300px] aspect-[9/16] rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-xl bg-black relative group select-none">
      {!isPlaying ? (
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          aria-label={`Play ${title}`}
          className="relative w-full h-full block cursor-pointer"
        >
          <img
            src={`https://i.ytimg.com/vi/${videoId}/oar2.jpg`}
            alt={title}
            onError={(e) => {
              if (e.currentTarget.dataset.fallback) return;
              e.currentTarget.dataset.fallback = '1';
              e.currentTarget.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gray-900/90 hover:bg-gray-900 text-white flex items-center justify-center shadow-2xl border border-white/20 group-hover:scale-110 transition-transform">
              <Play className="w-6 h-6 sm:w-7 sm:h-7 ml-1" fill="currentColor" />
            </div>
          </div>
        </button>
      ) : (
        <>
          <iframe
            ref={iframeRef}
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&fs=0&controls=0&loop=1&playlist=${videoId}&enablejsapi=1`}
            title={title}
            className="w-full h-[calc(100%+150px)] -mt-[75px] border-0 pointer-events-none"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
          <div
            onClick={handleStop}
            className="absolute inset-0 cursor-pointer flex items-end justify-between p-3 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleStop();
              }}
              aria-label="Pause video"
              className="w-9 h-9 rounded-full bg-gray-900/85 text-white flex items-center justify-center border border-white/15 shadow-lg hover:bg-gray-900 cursor-pointer"
            >
              <Pause className="w-4 h-4" fill="currentColor" />
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className="w-9 h-9 rounded-full bg-gray-900/85 text-white flex items-center justify-center border border-white/15 shadow-lg hover:bg-gray-900 cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

interface HowItWorksProps {
  embedded?: boolean;
}

export default function HowItWorks({ embedded = false }: HowItWorksProps) {
  const { setSelectedCategory } = useStore();
  const [activeGuide, setActiveGuide] = useState<'access' | 'return'>('access');
  const [consoleType, setConsoleType] = useState<'PS5' | 'PS4'>('PS5');
  const [returnStepIdx, setReturnStepIdx] = useState<0 | 1>(0);
  const [showMobileVideo, setShowMobileVideo] = useState(false);

  const accessSteps =
    consoleType === 'PS5'
      ? ['Switch User', 'Add User', 'Get Started', 'Agree', 'Confirm', 'QR Code']
      : ['Switch User', 'New User', 'Create User', 'Accept', 'Next', 'QR Code'];

  const returnStepsData =
    consoleType === 'PS5'
      ? {
          step1Title: 'Step 1: Disable Console Sharing and Offline Play on the given account',
          step1Items: [
            'Switch to the game account given',
            'Go to Settings (gear icon at the top-right)',
            'Select Users and Accounts',
            'Go to Other',
            'Select Console Sharing and Offline Play',
            'Select Disable',
          ],
          step2Title: 'Step 2: Remove a user account from PS5',
          step2Items: [
            'Go to Settings (Gear icon)',
            'Select Users and Accounts',
            'Select Delete Users',
            'Select the user profile/account you want to remove',
            'Confirm by selecting Delete',
          ],
          note: 'Make a proper video of doing both steps and share ✅',
        }
      : {
          step1Title: 'Step 1: Primary Deactivation',
          step1Items: [
            'In the account given by us, go to the Settings menu',
            'Select Account Management',
            'Select Activate as Your Primary PS4',
            'Select Deactivate and confirm by selecting Yes',
          ],
          step2Title: 'Step 2: Delete ID',
          step2Items: [
            'Navigate to the Settings menu from the home screen',
            'Select Login Settings',
            'Choose User Management',
            'Select Delete User',
            'Select the user you wish to remove from the list',
            'Select Delete and confirm by selecting Yes',
          ],
          note: 'Make a proper video and send ✅',
        };

  const activeVideoId = activeGuide === 'access' ? 'egZeWmqHClU' : 'U4Nx2se-mgA';
  const activeVideoTitle =
    activeGuide === 'access'
      ? 'How to get access via QR Code'
      : 'How to return Primary access account';

  return (
    <div
      className={
        embedded
          ? 'w-full space-y-4 sm:space-y-6'
          : 'w-full mx-auto px-3 sm:px-6 lg:px-12 xl:px-24 py-5 sm:py-10 md:py-14 space-y-4 sm:space-y-8'
      }
    >
      {/* Header */}
      {embedded ? (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-1 sm:w-1.5 h-5 sm:h-7 bg-emerald-500 rounded-full shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <QrCode className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 shrink-0" />
                <h2 className="text-sm sm:text-xl font-black tracking-wide sm:tracking-widest text-[#1F2937] uppercase truncate">
                  How It Works
                </h2>
              </div>
              <p className="hidden sm:block text-xs text-[#6B7280] font-medium mt-0.5">
                Quick QR login setup &amp; Primary account return guide for PS5 &amp; PS4
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedCategory('How it Works');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-full bg-[#FCFBF6] hover:bg-gray-900 text-gray-900 hover:text-white border border-[#D1D5DB] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all shadow-xs cursor-pointer group shrink-0"
          >
            <span>Full Guide</span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center space-y-1.5 sm:space-y-3">
          <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FCFBF6] border border-[#E5E7EB] text-[#1F2937] text-xs font-bold uppercase tracking-wider shadow-sm">
            <Gamepad2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>Step-by-Step Setup &amp; Return Guide</span>
          </div>
          <h1 className="text-xl sm:text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-wider">
            How It Works
          </h1>
          <p className="hidden sm:block text-[#4B5563] text-xs sm:text-sm max-w-2xl">
            Choose whether you are setting up a rented game or returning a Primary account.
          </p>
        </div>
      )}

      {/* Top Mode Switcher: Get Access vs Return Primary */}
      <div className="grid grid-cols-2 gap-2 max-w-xl mx-auto p-1.5 bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl shadow-sm">
        <button
          type="button"
          onClick={() => setActiveGuide('access')}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 sm:py-3 px-2.5 sm:px-4 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeGuide === 'access'
              ? 'bg-gray-900 text-white shadow'
              : 'text-[#4B5563] hover:text-gray-900'
          }`}
        >
          <QrCode className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
          <span>Get Access</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveGuide('return')}
          className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 sm:py-3 px-2.5 sm:px-4 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeGuide === 'return'
              ? 'bg-gray-900 text-white shadow'
              : 'text-[#4B5563] hover:text-gray-900'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400 shrink-0" />
          <span>Return Account</span>
        </button>
      </div>

      {/* Main Content Card */}
      <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-md sm:shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Steps Side */}
          <div className="lg:col-span-7 space-y-4">
            {/* Console Toggle + Mobile Watch Video Button */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB]">
              <div className="inline-flex p-1 bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl">
                {(['PS5', 'PS4'] as const).map((plat) => (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => setConsoleType(plat)}
                    className={`px-3.5 sm:px-5 py-1.5 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      consoleType === plat
                        ? plat === 'PS5'
                          ? 'bg-gray-900 text-white shadow'
                          : 'bg-blue-600 text-white shadow'
                        : 'text-[#4B5563] hover:text-gray-900'
                    }`}
                  >
                    {plat}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowMobileVideo(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-900 text-white text-[11px] font-bold uppercase tracking-wider shadow cursor-pointer"
              >
                <Play className="w-3 h-3" fill="currentColor" />
                <span>Video Guide</span>
              </button>
            </div>

            {activeGuide === 'access' ? (
              <div className="space-y-3 sm:space-y-4">
                <h2 className="text-sm sm:text-xl font-black text-gray-900 uppercase tracking-wide">
                  {consoleType} QR Access Steps
                </h2>
                <p className="text-xs sm:text-sm text-[#4B5563]">
                  Follow these steps and share the QR Code with us:
                </p>

                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 text-[11px] sm:text-xs font-extrabold text-gray-900">
                  {accessSteps.map((step, i, arr) => (
                    <div key={step} className="flex items-center gap-2">
                      <span className="w-full sm:w-auto px-2.5 sm:px-3 py-2 rounded-xl bg-[#F5F4EE] border border-[#E5E7EB] shadow-2xs">
                        {i + 1}. {step}
                      </span>
                      {i < arr.length - 1 && (
                        <span className="hidden sm:inline text-emerald-600 font-black">→</span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-amber-800 text-xs font-bold">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Note: Don&apos;t do Guest User</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 sm:space-y-4">
                <h2 className="text-sm sm:text-xl font-black text-gray-900 uppercase tracking-wide">
                  {consoleType} Primary Return Steps
                </h2>

                {/* Mobile Step Switcher Pills */}
                <div className="sm:hidden grid grid-cols-2 gap-1.5 p-1 bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setReturnStepIdx(0)}
                    className={`py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                      returnStepIdx === 0
                        ? 'bg-white text-gray-900 shadow-xs border border-[#E5E7EB]'
                        : 'text-[#6B7280]'
                    }`}
                  >
                    Step 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setReturnStepIdx(1)}
                    className={`py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                      returnStepIdx === 1
                        ? 'bg-white text-gray-900 shadow-xs border border-[#E5E7EB]'
                        : 'text-[#6B7280]'
                    }`}
                  >
                    Step 2
                  </button>
                </div>

                {/* Step 1 Card */}
                <div
                  className={`${
                    returnStepIdx === 0 ? 'block' : 'hidden sm:block'
                  } bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl p-3.5 sm:p-4 space-y-2`}
                >
                  <h3 className="text-xs sm:text-sm font-black text-gray-900 uppercase">
                    {returnStepsData.step1Title}
                  </h3>
                  <ul className="space-y-1 sm:space-y-1.5 text-xs sm:text-sm text-[#4B5563] list-disc pl-4 sm:pl-5">
                    {returnStepsData.step1Items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                {/* Step 2 Card */}
                <div
                  className={`${
                    returnStepIdx === 1 ? 'block' : 'hidden sm:block'
                  } bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl p-3.5 sm:p-4 space-y-2`}
                >
                  <h3 className="text-xs sm:text-sm font-black text-gray-900 uppercase">
                    {returnStepsData.step2Title}
                  </h3>
                  <ul className="space-y-1 sm:space-y-1.5 text-xs sm:text-sm text-[#4B5563] list-disc pl-4 sm:pl-5">
                    {returnStepsData.step2Items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-emerald-800 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{returnStepsData.note}</span>
                </div>
              </div>
            )}
          </div>

          {/* Desktop Video Column */}
          <div className="hidden lg:flex lg:col-span-5 flex-col items-center">
            <CleanShortPlayer
              videoId={activeVideoId}
              title={activeVideoTitle}
            />
          </div>
        </div>
      </div>

      {/* Mobile Video Modal (Opens only when requested) */}
      <AnimatePresence>
        {showMobileVideo && (
          <div
            onClick={() => setShowMobileVideo(false)}
            className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 lg:hidden"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex flex-col items-center gap-3 w-full max-w-[300px]"
            >
              <button
                type="button"
                onClick={() => setShowMobileVideo(false)}
                aria-label="Close video guide"
                className="self-end bg-white text-gray-900 p-2 rounded-full shadow-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <CleanShortPlayer
                videoId={activeVideoId}
                title={activeVideoTitle}
              />
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
