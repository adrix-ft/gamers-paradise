import { useState, useEffect, useMemo } from 'react';
import { apiFetch } from './api';
import type { Game } from '../context/StoreContext';

export const LOCAL_REVIEWS_KEY = 'trust_vault_customer_reviews';

export interface CustomerReview {
  id: string;
  name: string;
  rating: number;
  comment: string;
  photoUrl?: string;
  createdAt: string;
}

export const SAMPLE_REVIEWS_BASE: Array<Omit<CustomerReview, 'photoUrl'>> = [
  {
    id: 'demo-rev-1',
    name: 'Aarav Mehta',
    rating: 5,
    comment: 'Got Spider-Man 2 PS5 Primary within 4 minutes on WhatsApp. QR code login worked smoothly on my personal PSN account!',
    createdAt: '2026-12-10T14:20:00Z',
  },
  {
    id: 'demo-rev-2',
    name: 'Rohan Kulkarni',
    rating: 5,
    comment: 'Took PS Plus Deluxe 12 Months (PS5 Primary). Saved huge compared to PlayStation Store and every game works flawlessly.',
    createdAt: '2026-12-08T18:45:00Z',
  },
  {
    id: 'demo-rev-3',
    name: 'Kabir Sharma',
    rating: 5,
    comment: 'Super fast support on WhatsApp. Rented Black Myth Wukong for 1 month and setup took less than 5 mins.',
    createdAt: '2026-12-06T11:10:00Z',
  },
  {
    id: 'demo-rev-4',
    name: 'Vivaan Verma',
    rating: 4,
    comment: 'Great pricing for 2 months Secondary rent on God of War Ragnarok. Clear instructions shared right away.',
    createdAt: '2026-12-04T20:05:00Z',
  },
  {
    id: 'demo-rev-5',
    name: 'Siddharth Nair',
    rating: 5,
    comment: 'Returned my Primary account after finishing Ghost of Tsushima and immediately rented my next game. 100% trusted store.',
    createdAt: '2026-12-02T16:30:00Z',
  },
  {
    id: 'demo-rev-6',
    name: 'Aditya Joshi',
    rating: 5,
    comment: 'Tried Gamers Paradise for PS Plus Extra 3 Months. Instant QR scan, no password hassle at all.',
    createdAt: '2026-11-29T13:15:00Z',
  },
  {
    id: 'demo-rev-7',
    name: 'Karan Malhotra',
    rating: 5,
    comment: 'Best place for PS5 game rentals in India. Already rented 3 titles here and every delivery was instant.',
    createdAt: '2026-11-26T19:50:00Z',
  },
  {
    id: 'demo-rev-8',
    name: 'Devansh Patel',
    rating: 4,
    comment: 'Legit service! Had a quick doubt on PS4 Primary return steps and support helped me live on WhatsApp.',
    createdAt: '2026-11-23T15:40:00Z',
  },
  {
    id: 'demo-rev-9',
    name: 'Pranav Iyer',
    rating: 5,
    comment: 'Rented Cyberpunk & Horizon on PS5. Way cheaper than buying full discs and zero issues.',
    createdAt: '2026-11-20T12:25:00Z',
  },
  {
    id: 'demo-rev-10',
    name: 'Nikhil Kapoor',
    rating: 5,
    comment: '10/10 trust. Instant account access, polite support, and prices match everything shown on the website.',
    createdAt: '2026-11-18T17:05:00Z',
  },
];

/** Loads backend/cached reviews and proofs and enriches sample reviews with random database images. */
export function useReviewsAndProofs(catalog: Game[]) {
  const [proofs, setProofs] = useState<string[]>([]);
  const [loadingProofs, setLoadingProofs] = useState(true);

  const [randomSeeds] = useState<number[]>(() =>
    Array.from({ length: SAMPLE_REVIEWS_BASE.length }, () => Math.random())
  );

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
            localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(data));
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

  const sampleReviews = useMemo<CustomerReview[]>(() => {
    const dbImagePool = Array.from(
      new Set([
        ...proofs,
        ...catalog
          .map((g) => g.horizontalCoverUrl || g.customCoverUrl || '')
          .filter((u) => u.startsWith('http') || u.startsWith('/')),
      ])
    );

    return SAMPLE_REVIEWS_BASE.map((rev, idx) => {
      const attachPhoto = idx % 3 !== 2;
      const randomImg =
        attachPhoto && dbImagePool.length > 0
          ? dbImagePool[Math.floor(randomSeeds[idx] * dbImagePool.length)]
          : undefined;
      return {
        ...rev,
        photoUrl: randomImg,
      };
    });
  }, [proofs, catalog, randomSeeds]);

  const displayedReviews = useMemo<CustomerReview[]>(() => {
    const realIds = new Set(reviews.map((r) => r.id));
    return [...reviews, ...sampleReviews.filter((r) => !realIds.has(r.id))];
  }, [reviews, sampleReviews]);

  const avgRating =
    displayedReviews.length > 0
      ? (
          displayedReviews.reduce((sum, r) => sum + r.rating, 0) / displayedReviews.length
        ).toFixed(1)
      : '5.0';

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
