import React, { useState, useRef } from 'react';
import {
  ShieldCheck,
  Star,
  Upload,
  X,
  Send,
  MessageSquareHeart,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../utils/api';
import {
  CustomerReview,
  LOCAL_REVIEWS_KEY,
  useReviewsAndProofs,
} from '../utils/reviews';

export type { CustomerReview };

interface ProofSectionProps {
  onSelectImage: (url: string) => void;
}

function compressImageFile(file: File, maxDim = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export default function ProofSection({ onSelectImage }: ProofSectionProps) {
  const { showToast, catalog } = useStore();
  const {
    proofs,
    loadingProofs,
    setReviews,
    loadingReviews,
    displayedReviews,
    avgRating,
  } = useReviewsAndProofs(catalog);

  // Review Form State
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState('');
  const [photoBase64, setPhotoBase64] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [mobileTab, setMobileTab] = useState<'reviews' | 'proofs' | 'write'>('reviews');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file', 'error');
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      setPhotoBase64(compressed);
    } catch {
      showToast('Could not process selected photo', 'error');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = reviewerName.trim();
    const trimmedComment = reviewText.trim();

    if (!trimmedName) {
      showToast('Please enter your name', 'error');
      return;
    }
    if (!trimmedComment) {
      showToast('Please write your review', 'error');
      return;
    }

    const clampedRating = Math.min(5, Math.max(1, rating));
    setSubmitting(true);

    const fallbackReview: CustomerReview = {
      id: `rev-${Date.now()}`,
      name: trimmedName,
      rating: clampedRating,
      comment: trimmedComment,
      photoUrl: photoBase64 || undefined,
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await apiFetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          rating: clampedRating,
          comment: trimmedComment,
          photoBase64: photoBase64 || undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.reviews)) {
          setReviews(data.reviews);
          localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(data.reviews));
        } else if (data.review) {
          setReviews((prev) => {
            const next = [data.review, ...prev];
            localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(next));
            return next;
          });
        }
      } else {
        throw new Error('Backend review save failed');
      }
    } catch {
      setReviews((prev) => {
        const next = [fallbackReview, ...prev];
        localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(next));
        return next;
      });
    } finally {
      setReviewerName('');
      setRating(5);
      setHoverRating(0);
      setReviewText('');
      setPhotoBase64('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSubmitting(false);
      setMobileTab('reviews');
      showToast('Thank you! Your review has been submitted.', 'success');
    }
  };

  return (
    <div className="py-5 sm:py-10 md:py-16 w-full overflow-hidden space-y-6 sm:space-y-16">
      {/* Compact Header + Mobile App Tabs */}
      <div className="w-full mx-auto px-3 sm:px-6 lg:px-12 xl:px-24 space-y-4">
        <div className="flex flex-col items-center text-center space-y-1.5 sm:space-y-3">
          <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FCFBF6] border border-[#E5E7EB] text-[#1F2937] text-xs font-bold uppercase tracking-wider shadow-sm">
            <MessageSquareHeart className="w-3.5 h-3.5 text-emerald-500" />
            <span>Reviews &amp; Proofs</span>
          </div>
          <h1 className="text-xl sm:text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-wider">
            Reviews &amp; Proofs
          </h1>
          <p className="hidden sm:block text-[#4B5563] text-xs sm:text-sm max-w-xl">
            Let us know about your experience by writing a review. All customer reviews are publicly viewable below.
          </p>
        </div>

        {/* Mobile Switcher Tabs */}
        <div className="lg:hidden grid grid-cols-3 gap-1.5 p-1 bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl shadow-sm max-w-md mx-auto">
          <button
            type="button"
            onClick={() => setMobileTab('reviews')}
            className={`py-2 px-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              mobileTab === 'reviews' ? 'bg-gray-900 text-white shadow' : 'text-[#4B5563]'
            }`}
          >
            Reviews ({displayedReviews.length})
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('proofs')}
            className={`py-2 px-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              mobileTab === 'proofs' ? 'bg-gray-900 text-white shadow' : 'text-[#4B5563]'
            }`}
          >
            Proofs ({proofs.length})
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('write')}
            className={`py-2 px-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              mobileTab === 'write'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-emerald-700 bg-emerald-50'
            }`}
          >
            + Review
          </button>
        </div>
      </div>

      {/* ==================== 1. CUSTOMER REVIEWS SECTION ==================== */}
      <section className="w-full mx-auto px-3 sm:px-6 lg:px-12 xl:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Write a Review Form */}
          <form
            onSubmit={handleSubmitReview}
            className={`${mobileTab === 'write' ? 'block' : 'hidden lg:block'} lg:col-span-5 bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-md sm:shadow-lg space-y-3.5 sm:space-y-5`}
          >
            <div className="border-b border-[#E5E7EB] pb-2.5 sm:pb-4">
              <h2 className="text-sm sm:text-lg font-black text-gray-900 uppercase tracking-wider">
                Write a Review
              </h2>
              <p className="hidden sm:block text-xs text-[#4B5563] mt-1">
                Let us know about your experience by writing a review.
              </p>
            </div>

            {/* Name */}
            <div>
              <label className="block text-[10px] sm:text-[11px] font-black text-[#4B5563] uppercase tracking-wider mb-1 sm:mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="Write your name"
                maxLength={80}
                className="w-full bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400"
              />
            </div>

            {/* Star Rating (1 to 5) */}
            <div>
              <label className="block text-[10px] sm:text-[11px] font-black text-[#4B5563] uppercase tracking-wider mb-1 sm:mb-1.5">
                Give Stars ({rating} / 5)
              </label>
              <div className="flex items-center gap-1.5 sm:gap-2 bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-3 py-2 sm:px-4 sm:py-3">
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const filled = (hoverRating || rating) >= starValue;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onMouseEnter={() => setHoverRating(starValue)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(starValue)}
                      aria-label={`Rate ${starValue} star${starValue > 1 ? 's' : ''}`}
                      className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 sm:w-7 sm:h-7 ${
                          filled ? 'text-amber-400' : 'text-gray-300'
                        } transition-colors`}
                        fill={filled ? 'currentColor' : 'none'}
                      />
                    </button>
                  );
                })}
                <span className="ml-auto text-[11px] sm:text-xs font-bold text-[#4B5563]">
                  {rating === 1
                    ? 'Poor'
                    : rating === 2
                    ? 'Fair'
                    : rating === 3
                    ? 'Good'
                    : rating === 4
                    ? 'Very Good'
                    : 'Excellent'}
                </span>
              </div>
            </div>

            {/* Review Text Box */}
            <div>
              <label className="block text-[10px] sm:text-[11px] font-black text-[#4B5563] uppercase tracking-wider mb-1 sm:mb-1.5">
                Your Review
              </label>
              <textarea
                rows={3}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience..."
                maxLength={1500}
                className="w-full bg-[#F5F4EE] border border-[#E5E7EB] rounded-xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400 resize-y"
              />
            </div>

            {/* Optional Photo Upload */}
            <div>
              <label className="block text-[10px] sm:text-[11px] font-black text-[#4B5563] uppercase tracking-wider mb-1 sm:mb-1.5">
                Upload Photo (Optional)
              </label>

              {photoBase64 ? (
                <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden border border-[#E5E7EB] bg-[#F5F4EE]">
                  <img
                    src={photoBase64}
                    alt="Uploaded review preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoBase64('');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="absolute top-1.5 right-1.5 bg-gray-900/80 text-white p-1 rounded-full hover:bg-red-600 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 w-full py-2.5 sm:py-3.5 px-4 rounded-xl bg-[#F5F4EE] hover:bg-[#E5E7EB]/60 border border-dashed border-[#D1D5DB] text-[11px] sm:text-xs font-bold text-[#4B5563] hover:text-gray-900 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Choose a photo</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Submit Review */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 sm:py-3.5 px-5 rounded-xl sm:rounded-2xl bg-gray-900 hover:bg-gray-800 text-white font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Submitting...' : 'Submit Review'}</span>
            </button>
          </form>

          {/* All Viewable Reviews */}
          <div className={`${mobileTab === 'reviews' ? 'block' : 'hidden lg:block'} lg:col-span-7 space-y-3 sm:space-y-5`}>
            <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-3.5 sm:p-5 flex items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-black text-base sm:text-lg">
                  {avgRating}
                </div>
                <div>
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-[11px] sm:text-xs font-bold text-[#4B5563] mt-0.5">
                    {displayedReviews.length} Customer Review{displayedReviews.length === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>All Reviews Viewable</span>
              </span>
            </div>

            {loadingReviews && displayedReviews.length === 0 ? (
              <div className="bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-8 flex justify-center">
                <div className="w-7 h-7 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : displayedReviews.length === 0 ? (
              <div className="bg-[#FCFBF6] border border-dashed border-[#D1D5DB] rounded-2xl p-8 text-center space-y-2">
                <MessageSquareHeart className="w-8 h-8 text-gray-400 mx-auto" />
                <h3 className="text-sm sm:text-base font-black text-gray-900 uppercase">No Reviews Yet</h3>
                <p className="text-xs text-[#4B5563]">
                  Be the first to share your experience!
                </p>
              </div>
            ) : (
              <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 hide-scrollbar -mx-3 px-3 lg:mx-0 lg:px-0 lg:block lg:space-y-4 lg:max-h-[680px] lg:overflow-y-auto lg:pr-1 lg:custom-scrollbar">
                {displayedReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="w-[78vw] sm:w-[320px] lg:w-auto shrink-0 snap-start bg-[#FCFBF6] border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 shadow-sm space-y-2.5 sm:space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-black text-gray-900 uppercase tracking-wide truncate">
                          {rev.name}
                        </h3>
                        <p className="text-[10px] sm:text-[11px] text-[#6B7280] font-medium">
                          {new Date(rev.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                              i <= rev.rating ? 'text-amber-400' : 'text-gray-200'
                            }`}
                            fill={i <= rev.rating ? 'currentColor' : 'none'}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#374151] leading-relaxed whitespace-pre-line line-clamp-5 lg:line-clamp-none">
                      {rev.comment}
                    </p>

                    {rev.photoUrl && (
                      <div
                        onClick={() => onSelectImage(rev.photoUrl!)}
                        className="inline-flex items-center gap-2 cursor-pointer group"
                      >
                        <img
                          src={rev.photoUrl}
                          alt={`Review photo by ${rev.name}`}
                          className="w-20 h-20 sm:w-28 sm:h-28 object-cover rounded-xl border border-[#E5E7EB] group-hover:opacity-90 transition-opacity shadow-sm"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== 2. WHATSAPP DELIVERY PROOFS SECTION ==================== */}
      <section className={`${mobileTab === 'proofs' ? 'block' : 'hidden lg:block'} lg:pt-6 lg:border-t lg:border-[#E5E7EB]/80`}>
        <div className="hidden lg:flex flex-col items-center text-center space-y-3 mb-10 px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified Game Delivery Proofs</span>
          </div>
          <h2 className="text-2xl md:text-4xl font-black text-gray-900 uppercase tracking-wider">
            WhatsApp Delivery Screenshots
          </h2>
          <p className="text-gray-600 text-xs sm:text-sm max-w-lg">
            Real WhatsApp screenshots of game &amp; PS Plus deliveries uploaded from our community orders. Click any screenshot to enlarge.
          </p>
        </div>

        {loadingProofs ? (
          <div className="flex justify-center items-center h-40 sm:h-64">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : proofs.length === 0 ? (
          <div className="text-center py-10 sm:py-16 bg-[#FCFBF6] rounded-2xl border border-[#E5E7EB] shadow-sm max-w-4xl mx-auto px-4">
            <ImageIcon className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400 mx-auto mb-2 sm:mb-3" />
            <p className="text-gray-700 text-xs uppercase font-bold tracking-wider mb-1">
              No WhatsApp delivery proofs uploaded yet.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Single Horizontal Swipe Row */}
            <div className="lg:hidden px-3">
              <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 hide-scrollbar">
                {proofs.map((url, index) => (
                  <div
                    key={`m-${index}`}
                    onClick={() => onSelectImage(url)}
                    className="shrink-0 snap-start w-[240px] aspect-video bg-[#F5F4EE] rounded-xl border border-[#E5E7EB] shadow overflow-hidden cursor-pointer"
                  >
                    <img
                      src={url}
                      alt={`Delivery Proof ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Desktop Double Marquee */}
            <div className="hidden lg:flex relative flex-col gap-6 w-full py-4 overflow-hidden">
              {/* Row 1: Moves Left */}
              <div className="flex gap-6 w-full group">
                <div className="flex animate-marquee gap-6 whitespace-nowrap min-w-full shrink-0 items-center justify-around px-3">
                  {[...proofs].map((url, index) => (
                    <div
                      key={`r1-${index}`}
                      onClick={() => onSelectImage(url)}
                      className="relative shrink-0 w-[300px] sm:w-[350px] md:w-[420px] aspect-video bg-[#F5F4EE] rounded-xl border border-[#E5E7EB] shadow-md overflow-hidden cursor-pointer transform transition-transform duration-300 hover:scale-[1.02] hover:shadow-xl"
                    >
                      <img
                        src={url}
                        alt={`Delivery Proof ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
                <div
                  className="flex animate-marquee gap-6 whitespace-nowrap min-w-full shrink-0 items-center justify-around px-3"
                  aria-hidden="true"
                >
                  {[...proofs].map((url, index) => (
                    <div
                      key={`r1-dup-${index}`}
                      onClick={() => onSelectImage(url)}
                      className="relative shrink-0 w-[300px] sm:w-[350px] md:w-[420px] aspect-video bg-[#F5F4EE] rounded-xl border border-[#E5E7EB] shadow-md overflow-hidden cursor-pointer transform transition-transform duration-300 hover:scale-[1.02] hover:shadow-xl"
                    >
                      <img
                        src={url}
                        alt={`Delivery Proof Dup ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Row 2: Moves Right */}
              <div className="flex gap-6 w-full group">
                <div className="flex animate-marquee-reverse gap-6 whitespace-nowrap min-w-full shrink-0 items-center justify-around px-3">
                  {[...proofs].reverse().map((url, index) => (
                    <div
                      key={`r2-${index}`}
                      onClick={() => onSelectImage(url)}
                      className="relative shrink-0 w-[300px] sm:w-[350px] md:w-[420px] aspect-video bg-[#F5F4EE] rounded-xl border border-[#E5E7EB] shadow-md overflow-hidden cursor-pointer transform transition-transform duration-300 hover:scale-[1.02] hover:shadow-xl"
                    >
                      <img
                        src={url}
                        alt={`Delivery Proof Row 2 - ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
                <div
                  className="flex animate-marquee-reverse gap-6 whitespace-nowrap min-w-full shrink-0 items-center justify-around px-3"
                  aria-hidden="true"
                >
                  {[...proofs].reverse().map((url, index) => (
                    <div
                      key={`r2-dup-${index}`}
                      onClick={() => onSelectImage(url)}
                      className="relative shrink-0 w-[300px] sm:w-[350px] md:w-[420px] aspect-video bg-[#F5F4EE] rounded-xl border border-[#E5E7EB] shadow-md overflow-hidden cursor-pointer transform transition-transform duration-300 hover:scale-[1.02] hover:shadow-xl"
                    >
                      <img
                        src={url}
                        alt={`Delivery Proof Row 2 Dup - ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
