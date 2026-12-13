import { renderHook, waitFor } from '@testing-library/react';
import {
  useDailyChallenge,
  getUtcDateKey,
  msUntilNextUtcMidnight,
} from '../useDailyChallenge';
import * as challengeApi from '../../services/challengeApi';

jest.mock('../../services/challengeApi');

const sampleChallenge = {
  id: 42,
  title: 'Trapping Rain Water',
  difficulty: 'Hard',
  url: 'https://leetcode.com/problems/trapping-rain-water/',
  tags: ['Array', 'Two Pointers'],
  date: '2026-12-13',
  isPaidOnly: false,
};

describe('useDailyChallenge caching & UTC rollover', () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.clearAllMocks();
  });

  test('getUtcDateKey returns YYYY-MM-DD in UTC', () => {
    // 2026-12-13T19:33:00+05:30 is 2026-12-13T14:03:00Z
    const d = new Date('2026-12-13T14:03:00.000Z');
    expect(getUtcDateKey(d)).toBe('2026-12-13');
  });

  test('msUntilNextUtcMidnight computes time until 00:00:01 UTC (5:30 AM IST)', () => {
    const now = new Date('2026-12-13T23:59:51.000Z');
    expect(msUntilNextUtcMidnight(now)).toBe(10000);
  });

  test('fetches once and serves subsequent mounts from localStorage cache', async () => {
    challengeApi.fetchDailyChallenge.mockResolvedValueOnce(sampleChallenge);

    const { result, unmount } = renderHook(() => useDailyChallenge());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.challenge).toEqual(sampleChallenge);
    expect(challengeApi.fetchDailyChallenge).toHaveBeenCalledTimes(1);
    unmount();

    // Second mount on the same UTC day should use cache without calling API
    const { result: secondResult } = renderHook(() => useDailyChallenge());
    expect(secondResult.current.isLoading).toBe(false);
    expect(secondResult.current.challenge).toEqual(sampleChallenge);
    expect(challengeApi.fetchDailyChallenge).toHaveBeenCalledTimes(1);
  });

  test('ignores stale cache from a previous UTC day and fetches fresh challenge', async () => {
    window.localStorage.setItem(
      'algoforge_daily_challenge_v1',
      JSON.stringify({
        utcDate: '2020-01-01',
        challenge: { ...sampleChallenge, title: 'Old Challenge' },
      })
    );
    challengeApi.fetchDailyChallenge.mockResolvedValueOnce(sampleChallenge);

    const { result } = renderHook(() => useDailyChallenge());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.challenge.title).toBe('Trapping Rain Water');
    expect(challengeApi.fetchDailyChallenge).toHaveBeenCalledTimes(1);
  });
});
