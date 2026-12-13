import {
  getQuestionStatus,
  calcScore,
  totalQuestions,
  solvedCount,
  verdict,
  overallStats,
} from '../scoring';

const sampleTopic = {
  id: 'arrays',
  name: 'Arrays',
  sections: [
    {
      title: 'Basics',
      questions: [
        { name: 'Two Sum', tag: 'easy' },       // weight 1
        { name: '3Sum', tag: 'medium' },         // weight 2
        { name: 'Trapping Rain Water', tag: 'hard' }, // weight 3
      ],
    },
  ],
};

describe('scoring utilities (Unit Tests)', () => {
  test('getQuestionStatus returns status or "none" by default', () => {
    const state = { arrays: { 'Two Sum': 'solved' } };
    expect(getQuestionStatus(state, 'arrays', 'Two Sum')).toBe('solved');
    expect(getQuestionStatus(state, 'arrays', '3Sum')).toBe('none');
    expect(getQuestionStatus(state, 'graphs', 'BFS')).toBe('none');
  });

  test('totalQuestions counts all questions across sections', () => {
    expect(totalQuestions(sampleTopic)).toBe(3);
  });

  test('solvedCount counts only solved questions', () => {
    const state = {
      arrays: {
        'Two Sum': 'solved',
        '3Sum': 'attempted',
        'Trapping Rain Water': 'solved',
      },
    };
    expect(solvedCount(sampleTopic, state)).toBe(2);
  });

  test('calcScore computes weighted percentage (solved = 100%, attempted = 40%)', () => {
    // Total weight = 1 + 2 + 3 = 6
    // Two Sum solved (1) + 3Sum attempted (2 * 0.4 = 0.8) = 1.8 / 6 = 30%
    const state = {
      arrays: {
        'Two Sum': 'solved',
        '3Sum': 'attempted',
      },
    };
    expect(calcScore(sampleTopic, state)).toBe(30);
    expect(calcScore({ id: 'empty', sections: [] }, {})).toBe(0);
  });

  test('verdict returns appropriate tier for score thresholds', () => {
    expect(verdict(85).cls).toBe('v-ready');
    expect(verdict(60).cls).toBe('v-almost');
    expect(verdict(20).cls).toBe('v-notyet');
  });

  test('overallStats aggregates solved, attempted, and mastered topics', () => {
    const state = {
      arrays: {
        'Two Sum': 'solved',
        '3Sum': 'solved',
        'Trapping Rain Water': 'solved',
      },
    };
    const stats = overallStats([sampleTopic], state);
    expect(stats).toEqual({
      totalQ: 3,
      solved: 3,
      attempted: 0,
      mastered: 1,
    });
  });
});
