import { getAllRoadmapProblems, filterAndSortProblems } from '../filterProblems';

const mockTopics = [
  {
    id: 'arrays',
    name: 'Arrays',
    icon: '📊',
    sections: [
      {
        title: 'Two Pointers',
        questions: [
          { name: 'Two Sum', tag: 'easy', concept: 'Hash map lookup', companies: ['Google', 'Amazon'] },
          { name: '3Sum', tag: 'medium', concept: 'Sort and two pointers', companies: ['Meta'] },
        ],
      },
    ],
  },
  {
    id: 'graphs',
    name: 'Graphs',
    icon: '🕸️',
    sections: [
      {
        title: 'Traversal',
        questions: [
          { name: 'Word Ladder', tag: 'hard', concept: 'BFS shortest path', companies: ['Google'] },
        ],
      },
    ],
  },
];

describe('filterProblems utilities (Unit Tests)', () => {
  const allProblems = getAllRoadmapProblems(mockTopics);

  test('getAllRoadmapProblems flattens topics with metadata', () => {
    expect(allProblems).toHaveLength(3);
    expect(allProblems[0]).toMatchObject({
      name: 'Two Sum',
      topicId: 'arrays',
      topicName: 'Arrays',
      sectionTitle: 'Two Pointers',
    });
  });

  test('filters by search query across name and concept', () => {
    const res = filterAndSortProblems(allProblems, { search: 'shortest path' });
    expect(res).toHaveLength(1);
    expect(res[0].name).toBe('Word Ladder');
  });

  test('filters by difficulty and topicId', () => {
    const res = filterAndSortProblems(allProblems, { difficulty: 'medium', topicId: 'arrays' });
    expect(res).toHaveLength(1);
    expect(res[0].name).toBe('3Sum');
  });

  test('filters by progress status (solved / unsolved)', () => {
    const progress = { arrays: { 'Two Sum': 'solved' } };
    const solved = filterAndSortProblems(allProblems, { status: 'solved' }, progress);
    expect(solved.map((p) => p.name)).toEqual(['Two Sum']);

    const unsolved = filterAndSortProblems(allProblems, { status: 'unsolved' }, progress);
    expect(unsolved).toHaveLength(2);
  });

  test('filters by company name', () => {
    const google = filterAndSortProblems(allProblems, { company: 'Google' });
    expect(google.map((p) => p.name)).toEqual(['Two Sum', 'Word Ladder']);
  });
});
