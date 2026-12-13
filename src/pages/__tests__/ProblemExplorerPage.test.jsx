import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import progressReducer from '../../store/progressSlice';
import { ToastProvider } from '../../context/ToastContext';
import ProblemExplorerPage from '../ProblemExplorerPage';

function renderExplorer() {
  const store = configureStore({
    reducer: { progress: progressReducer },
    preloadedState: { progress: { byTopic: {} } },
  });

  return render(
    <Provider store={store}>
      <ToastProvider>
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <ProblemExplorerPage />
        </MemoryRouter>
      </ToastProvider>
    </Provider>
  );
}

describe('ProblemExplorerPage (Integration Test)', () => {
  test('renders problem explorer, filters by difficulty, and paginates', async () => {
    const user = userEvent.setup();
    renderExplorer();

    expect(screen.getByRole('heading', { name: 'Problem Explorer' })).toBeInTheDocument();

    // Pagination should be rendered for the full problem list
    const nextBtn = screen.getByLabelText('Next page');
    expect(nextBtn).toBeEnabled();

    // Filter by difficulty: hard
    const diffSelect = screen.getByLabelText('Difficulty');
    await user.selectOptions(diffSelect, 'hard');

    // Only hard tags should appear in the rendered list
    await waitFor(() => {
      const tags = document.querySelectorAll('.q-card .q-tag');
      expect(tags.length).toBeGreaterThan(0);
      tags.forEach((tag) => {
        expect(tag.textContent.toLowerCase()).toBe('hard');
      });
    });

    // Search for a specific problem (debounced 300ms)
    const searchInput = screen.getByPlaceholderText(/Search problems by title/i);
    await user.type(searchInput, 'Trapping Rain Water');

    await waitFor(
      () => {
        expect(screen.getByText('Trapping Rain Water')).toBeInTheDocument();
      },
      { timeout: 1000 }
    );
  });
});
