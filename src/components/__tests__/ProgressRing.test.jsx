import { render, screen } from '@testing-library/react';
import ProgressRing from '../ProgressRing';

describe('ProgressRing (UI Test)', () => {
  test('renders percentage text and "done" label', () => {
    render(<ProgressRing percent={75} />);
    expect(screen.getByText('75%')).toBeInTheDocument();
    expect(screen.getByText('done')).toBeInTheDocument();
  });

  test('computes SVG strokeDasharray proportional to percent', () => {
    const { container } = render(<ProgressRing percent={50} />);
    const fillCircle = container.querySelector('.ring-fill');
    expect(fillCircle).toBeInTheDocument();
    const circumference = 2 * Math.PI * 19;
    expect(fillCircle.style.strokeDasharray).toBe(`${0.5 * circumference} ${circumference}`);
  });
});
