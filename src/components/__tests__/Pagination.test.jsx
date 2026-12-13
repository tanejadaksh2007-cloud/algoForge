import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Pagination from '../Pagination';

describe('Pagination (UI Test)', () => {
  test('returns null when totalResults is 0', () => {
    const { container } = render(
      <Pagination totalResults={0} currentPage={1} totalPages={1} onPageChange={jest.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  test('renders page buttons, disables Prev on page 1, and triggers callbacks', async () => {
    const user = userEvent.setup();
    const onPageChange = jest.fn();
    const onPageSizeChange = jest.fn();

    render(
      <Pagination
        currentPage={1}
        totalPages={3}
        pageSize={10}
        totalResults={25}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    );

    expect(screen.getByLabelText('Previous page')).toBeDisabled();
    expect(screen.getByLabelText('Next page')).toBeEnabled();
    expect(screen.getByLabelText('Page 1')).toHaveAttribute('aria-current', 'page');

    await user.click(screen.getByLabelText('Page 2'));
    expect(onPageChange).toHaveBeenCalledWith(2);

    await user.click(screen.getByLabelText('Next page'));
    expect(onPageChange).toHaveBeenCalledWith(2);

    await user.selectOptions(screen.getByLabelText('Problems per page'), '20');
    expect(onPageSizeChange).toHaveBeenCalledWith(20);
  });
});
