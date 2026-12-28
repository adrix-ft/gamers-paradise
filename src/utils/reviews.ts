import { useState, useEffect, useMemo } from 'react';
import { apiFetch } from './api';
import type { Game } from '../context/StoreContext';

export const LOCAL_REVIEWS_KEY = 'trust_vault_customer_reviews';

export interface CompressedImageResult {
  dataUrl: string;
  originalKB: number;
  compressedKB: number;
}

/**
 * Compresses an image File in the browser (resize + adaptive JPEG quality)
 * before uploading to Supabase Storage.
 */
export function compressImageForUpload(
  file: File,
  options: { maxDim?: number; maxKB?: number; initialQuality?: number } = {}
): Promise<CompressedImageResult> {
  const maxDim = options.maxDim ?? 1080;
  const maxKB = options.maxKB ?? 250;
  const initialQuality = options.initialQuality ?? 0.8;
  const originalKB = Math.max(1, Math.round(file.size / 1024));

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrlRaw = String(reader.result);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          const fallbackKB = Math.max(1, Math.round((dataUrlRaw.length * 0.75) / 1024));
          resolve({ dataUrl: dataUrlRaw, originalKB, compressedKB: fallbackKB });
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = initialQuality;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        let compressedKB = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));

        while (compressedKB > maxKB && quality > 0.35) {
          quality = Math.max(0.35, Number((quality - 0.1).toFixed(2)));
          dataUrl = canvas.toDataURL('image/jpeg', quality);
          compressedKB = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
        }

        resolve({ dataUrl, originalKB, compressedKB });
      };
      img.onerror = () => reject(new Error('Could not decode image file'));
      img.src = dataUrlRaw;
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export interface CustomerReview {
  id: string;
  name: string;
  rating: number;
  comment: string;
  photoUrl?: string;
  createdAt: string;
}

/** Loads backend/cached real customer reviews and proofs. */
export function useReviewsAndProofs(_catalog: Game[]) {
  const [proofs, setProofs] = useState<string[]>([]);
  const [loadingProofs, setLoadingProofs] = useState(true);

  const [reviews, setReviews] = useState<CustomerReview[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_REVIEWS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => {
    async function fetchProofs() {
      try {
        const response = await apiFetch('/api/proofs');
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          throw new Error('Non-JSON response');
        }
        if (!response.ok) throw new Error(`Status ${response.status}`);
        const data = await response.json();
        if (Array.isArray(data)) {
          setProofs(data);
        }
      } catch (err) {
        console.warn('Could not fetch proofs:', err);
      } finally {
        setLoadingProofs(false);
      }
    }

    async function fetchReviews() {
      try {
        const response = await apiFetch('/api/reviews');
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data)) {
            setReviews(data);
            try {
              localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(data));
            } catch {}
          }
        }
      } catch (err) {
        console.warn('Could not fetch reviews from backend, using local cache:', err);
      } finally {
        setLoadingReviews(false);
      }
    }

    fetchProofs();
    fetchReviews();
  }, []);

  const displayedReviews = reviews;

  const avgRating = useMemo(() => {
    if (displayedReviews.length === 0) return '0.0';
    return (
      displayedReviews.reduce((sum, r) => sum + r.rating, 0) / displayedReviews.length
    ).toFixed(1);
  }, [displayedReviews]);

  return {
    proofs,
    loadingProofs,
    reviews,
    setReviews,
    loadingReviews,
    displayedReviews,
    avgRating,
  };
}
