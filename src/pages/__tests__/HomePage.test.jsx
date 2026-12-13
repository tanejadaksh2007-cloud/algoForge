import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import progressReducer from '../../store/progressSlice';
import { TOPICS } from '../../data';
import HomePage from '../HomePage';

jest.mock('../../hooks/useDailyChallenge', () => ({
  useDailyChallenge: () => ({
    challenge: {
      id: 1,
      title: 'Two Sum',
      difficulty: 'Easy',
      date: '2026-12-13',
      url: 'https://leetcode.com/problems/two-sum/',
      tags: ['Array', 'Hash Table'],
    },
    isLoading: false,
    error: null,
    refetch: jest.fn(),
  }),
}));

describe('HomePage (Integration Test)', () => {
  test('renders dashboard hero stats, daily challenge, FAANG banner, and all topic cards', () => {
    const store = configureStore({
      reducer: { progress: progressReducer },
      preloadedState: { progress: { byTopic: {} } },
    });

    render(
      <Provider store={store}>
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <HomePage />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByRole('heading', { name: 'AlgoForge' })).toBeInTheDocument();
    expect(screen.getByText('Problems solved')).toBeInTheDocument();
    expect(screen.getByText('Topics mastered')).toBeInTheDocument();
    expect(screen.getByText('Topics remaining')).toBeInTheDocument();
    expect(screen.getByText(String(TOPICS.length))).toBeInTheDocument();

    // Daily Challenge Card rendered from mocked hook
    expect(screen.getByText('Daily Coding Challenge')).toBeInTheDocument();
    expect(screen.getByText('#1 Two Sum')).toBeInTheDocument();

    // Navigation links
    expect(screen.getByRole('link', { name: /Explore All Problems/i })).toHaveAttribute('href', '/problems');
    expect(screen.getByRole('link', { name: /Explore FAANG List/i })).toHaveAttribute('href', '/faang');

    // Topic cards rendered
    expect(screen.getByText(TOPICS[0].name)).toBeInTheDocument();
  });
});
