import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import progressReducer from '../../store/progressSlice';
import { ToastProvider } from '../../context/ToastContext';
import QuestionCard from '../QuestionCard';

const sampleQuestion = {
  name: 'Two Sum',
  tag: 'easy',
  concept: 'Use a hash map to store complements.',
  theory: 'O(n) single pass lookup.',
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(n)',
  keyPattern: 'Hash Map',
  companies: ['Google', 'Amazon'],
  link: 'https://leetcode.com/problems/two-sum/',
};

function renderQuestionCard(props = {}) {
  const store = configureStore({
    reducer: { progress: progressReducer },
    preloadedState: { progress: { byTopic: {} } },
  });

  return {
    store,
    ...render(
      <Provider store={store}>
        <ToastProvider>
          <QuestionCard
            topicId="arrays"
            question={sampleQuestion}
            isOpen={false}
            onToggle={jest.fn()}
            {...props}
          />
        </ToastProvider>
      </Provider>
    ),
  };
}

describe('QuestionCard (UI Test)', () => {
  test('renders question title, difficulty tag, and company badges', () => {
    renderQuestionCard();
    expect(screen.getByText('Two Sum')).toBeInTheDocument();
    expect(screen.getByText('easy')).toBeInTheDocument();
    expect(screen.getAllByText('Google').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: /Open Two Sum on LeetCode/i })).toHaveAttribute(
      'href',
      sampleQuestion.link
    );
  });

  test('calls onToggle when card header is clicked', async () => {
    const user = userEvent.setup();
    const onToggle = jest.fn();
    renderQuestionCard({ onToggle });

    await user.click(screen.getByText('Two Sum'));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  test('dispatches status update when Solved button is clicked', async () => {
    const user = userEvent.setup();
    const { store } = renderQuestionCard({ isOpen: true });

    const solvedBtn = screen.getByRole('button', { name: /Solved/i });
    await user.click(solvedBtn);

    expect(store.getState().progress.byTopic.arrays['Two Sum']).toBe('solved');
  });
});
