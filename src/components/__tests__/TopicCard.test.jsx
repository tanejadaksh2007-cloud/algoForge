import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import progressReducer from '../../store/progressSlice';
import TopicCard from '../TopicCard';

const mockTopic = {
  id: 'arrays',
  name: 'Arrays & Hashing',
  icon: '📊',
  sections: [
    {
      title: 'Fundamentals',
      questions: [
        { name: 'Two Sum', tag: 'easy' },
        { name: 'Group Anagrams', tag: 'medium' },
      ],
    },
  ],
};

function renderWithProviders(preloadedByTopic = {}) {
  const store = configureStore({
    reducer: { progress: progressReducer },
    preloadedState: { progress: { byTopic: preloadedByTopic } },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <TopicCard topic={mockTopic} />
      </MemoryRouter>
    </Provider>
  );
}

describe('TopicCard (UI Test)', () => {
  test('renders topic metadata, problem count, and link', () => {
    renderWithProviders();
    expect(screen.getByText('Arrays & Hashing')).toBeInTheDocument();
    expect(screen.getByText('2 problems')).toBeInTheDocument();
    expect(screen.getByText('0 solved')).toBeInTheDocument();
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/topic/arrays');
    expect(screen.queryByText('Mastered')).not.toBeInTheDocument();
  });

  test('shows Mastered badge when topic score >= 80%', () => {
    renderWithProviders({
      arrays: {
        'Two Sum': 'solved',
        'Group Anagrams': 'solved',
      },
    });
    expect(screen.getByText('2 solved')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('Mastered')).toBeInTheDocument();
  });
});
