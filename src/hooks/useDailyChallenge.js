import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchDailyChallenge } from '../services/challengeApi';

const CACHE_KEY = 'algoforge_daily_challenge_v1';

/**
 * Returns the current UTC date string (YYYY-MM-DD).
 * LeetCode's daily challenge resets at 00:00 UTC (5:30 AM IST).
 */
export function getUtcDateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

/**
 * Returns milliseconds remaining until the next 00:00 UTC (+ 1s buffer).
 */
export function msUntilNextUtcMidnight(now = new Date()) {
  const nextMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    1,
    0
  );
  return Math.max(1000, nextMidnight - now.getTime());
}

function readCachedChallenge(utcDate) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.utcDate === utcDate && parsed.challenge) {
      return parsed.challenge;
    }
  } catch {
    // Ignore corrupted cache
  }
  return null;
}

function writeCachedChallenge(utcDate, challenge) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ utcDate, challenge, cachedAt: Date.now() })
    );
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Custom hook to manage Daily Coding Challenge state:
 * - Caches today's challenge in localStorage keyed by UTC date (resets 00:00 UTC / 5:30 AM IST)
 * - Automatically schedules a refresh at the next 00:00 UTC rollover
 * - In-flight request deduplication & AbortController cleanup
 */
export function useDailyChallenge() {
  const [challenge, setChallenge] = useState(() => readCachedChallenge(getUtcDateKey()));
  const [isLoading, setIsLoading] = useState(() => !readCachedChallenge(getUtcDateKey()));
  const [error, setError] = useState(null);

  const abortControllerRef = useRef(null);
  const isFetchingRef = useRef(false);

  const loadChallenge = useCallback(async ({ force = false } = {}) => {
    const todayKey = getUtcDateKey();

    // Serve from cache if valid for today's UTC day and not forcing refresh
    if (!force) {
      const cached = readCachedChallenge(todayKey);
      if (cached) {
        setChallenge(cached);
        setError(null);
        setIsLoading(false);
        return;
      }
    }

    if (isFetchingRef.current) {
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    isFetchingRef.current = true;

    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchDailyChallenge(controller.signal);
      writeCachedChallenge(todayKey, data);
      setChallenge(data);
      setError(null);
    } catch (err) {
      if (err.isCanceled || controller.signal.aborted) {
        return;
      }
      // If we already have today's cached challenge (e.g. user clicked Refresh and hit 429), keep showing it
      const fallback = readCachedChallenge(todayKey);
      if (fallback) {
        setChallenge(fallback);
        setError(null);
      } else {
        setError(err.message || "Failed to load today's coding challenge.");
      }
    } finally {
      if (abortControllerRef.current === controller) {
        isFetchingRef.current = false;
        setIsLoading(false);
      }
    }
  }, []);

  // Initial load + automatic refresh at 00:00 UTC (5:30 AM IST)
  useEffect(() => {
    loadChallenge();

    let timerId;
    const scheduleNextRollover = () => {
      const delay = msUntilNextUtcMidnight();
      timerId = setTimeout(() => {
        loadChallenge({ force: true });
        scheduleNextRollover();
      }, delay);
    };
    scheduleNextRollover();

    return () => {
      clearTimeout(timerId);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [loadChallenge]);

  const refetch = useCallback(() => {
    return loadChallenge({ force: true });
  }, [loadChallenge]);

  return {
    challenge,
    isLoading,
    error,
    refetch,
  };
}
