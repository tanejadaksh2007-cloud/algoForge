import { normalizeChallenge } from '../challengeApi';

describe('challengeApi.normalizeChallenge (Unit Tests)', () => {
  test('normalizes full LeetCode API payload', () => {
    const raw = {
      questionFrontendId: '1',
      questionTitle: 'Two Sum',
      difficulty: 'easy',
      questionLink: 'https://leetcode.com/problems/two-sum/',
      topicTags: [{ name: 'Array' }, { name: 'Hash Table' }],
      date: '2026-12-13',
      isPaidOnly: false,
    };

    expect(normalizeChallenge(raw)).toEqual({
      id: '1',
      title: 'Two Sum',
      difficulty: 'Easy',
      url: 'https://leetcode.com/problems/two-sum/',
      tags: ['Array', 'Hash Table'],
      date: '2026-12-13',
      isPaidOnly: false,
    });
  });

  test('normalizes nested GraphQL payload with relative link', () => {
    const raw = {
      date: '2026-12-14',
      link: '/problems/count-fertile-pyramids-in-a-land/',
      question: {
        frontendQuestionId: '2088',
        title: 'Count Fertile Pyramids in a Land',
        titleSlug: 'count-fertile-pyramids-in-a-land',
        difficulty: 'Hard',
        isPaidOnly: false,
        topicTags: [{ name: 'Array' }, { name: 'Dynamic Programming' }],
      },
    };

    expect(normalizeChallenge(raw)).toEqual({
      id: '2088',
      title: 'Count Fertile Pyramids in a Land',
      difficulty: 'Hard',
      url: 'https://leetcode.com/problems/count-fertile-pyramids-in-a-land/',
      tags: ['Array', 'Dynamic Programming'],
      date: '2026-12-14',
      isPaidOnly: false,
    });
  });

  test('falls back safely when optional fields are missing', () => {
    const raw = {
      title: 'Custom Problem',
      titleSlug: 'custom-problem',
      tags: ['DP'],
    };

    expect(normalizeChallenge(raw)).toEqual({
      id: null,
      title: 'Custom Problem',
      difficulty: 'Unknown',
      url: 'https://leetcode.com/problems/custom-problem/',
      tags: ['DP'],
      date: null,
      isPaidOnly: false,
    });
  });

  test('throws on malformed non-object payload', () => {
    expect(() => normalizeChallenge(null)).toThrow('Received malformed response from challenge API.');
    expect(() => normalizeChallenge('<!doctype html>')).toThrow('Received malformed response from challenge API.');
  });
});
