import { useStore } from '../context/StoreContext';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

export function extractYouTubeVideoId(rawUrl: string): string | null {
  const url = (rawUrl || '').trim();
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com|youtube-nocookie\.com)\/(?:watch\?v=|embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{6,})/i,
    /youtu\.be\/([a-zA-Z0-9_-]{6,})/i,
    /[?&]v=([a-zA-Z0-9_-]{6,})/i,
  ];
  for (const re of patterns) {
    const match = url.match(re);
    if (match?.[1]) return match[1].split(/[?&/]/)[0];
  }
  return null;
}

export default function VideoModal() {
  const { playingTrailerUrl, setPlayingTrailerUrl } = useStore();

  if (!playingTrailerUrl) return null;

  const ytId = extractYouTubeVideoId(playingTrailerUrl);
  const embedUrl = ytId
    ? `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`
    : playingTrailerUrl;

  const isMp4 = playingTrailerUrl.toLowerCase().split('?')[0].endsWith('.mp4');

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 sm:p-8"
        onClick={() => setPlayingTrailerUrl(null)}
      >
        <button 
          className="absolute top-4 right-4 text-[#4B5563] hover:text-gray-900 bg-[#FCFBF6] p-2 rounded-full transition-colors z-[110]"
          onClick={() => setPlayingTrailerUrl(null)}
        >
          <X className="w-6 h-6" />
        </button>

        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full max-w-5xl aspect-video bg-black rounded-xl overflow-hidden shadow-2xl ring-1 ring-[#E5E7EB]"
          onClick={(e) => e.stopPropagation()}
        >
          {isMp4 ? (
            <video 
              src={embedUrl}
              autoPlay 
              controls 
              className="w-full h-full object-cover"
            />
          ) : (
            <iframe
              src={embedUrl}
              title="Trailer"
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
