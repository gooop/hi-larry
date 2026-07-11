import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CalendarPage from './CalendarPage';
import * as api from './api';

vi.mock('./api', () => ({
  listEvents: vi.fn(),
}));

const julyMeeting = {
  id: 1,
  date: '2026-07-24',
  time: '7:00 PM',
  location: "Gavin's place",
  bookTitle: 'Braiding Sweetgrass',
  bookAuthor: 'Robin Wall Kimmerer',
  readThrough: 'Chapter 9',
};

describe('CalendarPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.listEvents).mockResolvedValue([julyMeeting]);
  });

  const renderJuly = async () => {
    render(<CalendarPage initialDate={new Date(2026, 6, 1)} />);
    await waitFor(() => {
      expect(api.listEvents).toHaveBeenCalled();
    });
  };

  it('renders the current month and weekday headers', async () => {
    await renderJuly();

    expect(screen.getByText('JULY 2026')).toBeInTheDocument();
    for (const day of ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']) {
      expect(screen.getByText(day)).toBeInTheDocument();
    }
    expect(screen.getByText('31')).toBeInTheDocument();
  });

  it('marks days that have an event', async () => {
    await renderJuly();

    expect(
      screen.getByRole('button', { name: /event on 2026-07-24/i })
    ).toBeInTheDocument();
  });

  it('shows an event tooltip on hover with book, time, location, and reading', async () => {
    const user = userEvent.setup();
    await renderJuly();

    expect(screen.queryByText('Braiding Sweetgrass')).not.toBeInTheDocument();

    await user.hover(screen.getByRole('button', { name: /event on 2026-07-24/i }));

    expect(screen.getByText('Braiding Sweetgrass')).toBeInTheDocument();
    expect(screen.getByText('Robin Wall Kimmerer')).toBeInTheDocument();
    expect(screen.getByText('7:00 PM')).toBeInTheDocument();
    expect(screen.getByText("Gavin's place")).toBeInTheDocument();
    expect(screen.getByText('Chapter 9')).toBeInTheDocument();
  });

  it('hides the tooltip when the pointer leaves the day', async () => {
    const user = userEvent.setup();
    await renderJuly();

    const eventDay = screen.getByRole('button', { name: /event on 2026-07-24/i });
    await user.hover(eventDay);
    await user.unhover(eventDay);

    expect(screen.queryByText('Braiding Sweetgrass')).not.toBeInTheDocument();
  });

  it('navigates between months', async () => {
    const user = userEvent.setup();
    await renderJuly();

    await user.click(screen.getByRole('button', { name: /next month/i }));
    expect(screen.getByText('AUGUST 2026')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /previous month/i }));
    await user.click(screen.getByRole('button', { name: /previous month/i }));
    expect(screen.getByText('JUNE 2026')).toBeInTheDocument();
  });
});
