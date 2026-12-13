import reducer, {
  setQuestionStatus,
  resetProgress,
  selectQuestionStatus,
  selectProgressState,
} from '../progressSlice';

describe('progressSlice (Unit Tests)', () => {
  test('returns initial state', () => {
    const state = reducer(undefined, { type: 'unknown' });
    expect(state).toHaveProperty('byTopic');
    expect(typeof state.byTopic).toBe('object');
  });

  test('setQuestionStatus updates status for a topic and question', () => {
    const prev = { byTopic: {} };
    const next = reducer(
      prev,
      setQuestionStatus({ topicId: 'arrays', qName: 'Two Sum', status: 'solved' })
    );
    expect(next.byTopic.arrays['Two Sum']).toBe('solved');
  });

  test('resetProgress clears all topic progress', () => {
    const prev = { byTopic: { arrays: { 'Two Sum': 'solved' } } };
    const next = reducer(prev, resetProgress());
    expect(next.byTopic).toEqual({});
  });

  test('selectors read progress from root state', () => {
    const rootState = {
      progress: {
        byTopic: { arrays: { 'Two Sum': 'attempted' } },
      },
    };
    expect(selectProgressState(rootState)).toEqual({ arrays: { 'Two Sum': 'attempted' } });
    expect(selectQuestionStatus(rootState, 'arrays', 'Two Sum')).toBe('attempted');
    expect(selectQuestionStatus(rootState, 'arrays', 'Missing')).toBe('none');
  });
});
