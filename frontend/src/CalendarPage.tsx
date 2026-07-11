import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { BookClubEvent, listEvents } from './api';

const MONTHS = [
  'JANUARY',
  'FEBRUARY',
  'MARCH',
  'APRIL',
  'MAY',
  'JUNE',
  'JULY',
  'AUGUST',
  'SEPTEMBER',
  'OCTOBER',
  'NOVEMBER',
  'DECEMBER',
];

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

function dateKey(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

type CalendarPageProps = {
  initialDate?: Date;
};

export default function CalendarPage({
  initialDate = new Date(),
}: CalendarPageProps) {
  const [viewDate, setViewDate] = useState(
    new Date(initialDate.getFullYear(), initialDate.getMonth(), 1)
  );
  const [events, setEvents] = useState<BookClubEvent[]>([]);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  useEffect(() => {
    listEvents()
      .then(setEvents)
      .catch((error) => console.error('Failed to load events:', error));
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const eventsByDate = new Map(events.map((event) => [event.date, event]));

  const changeMonth = (delta: number) => {
    setViewDate(new Date(year, month + delta, 1));
    setHoveredDate(null);
  };

  return (
    <div className="calendar-page">
      <div className="section calendar-section">
        <div className="calendar-header">
          <button
            className="button button-neutral button-icon"
            aria-label="Previous month"
            onClick={() => changeMonth(-1)}
          >
            «
          </button>
          <h2 className="calendar-title">
            {MONTHS[month]} {year}
          </h2>
          <button
            className="button button-neutral button-icon"
            aria-label="Next month"
            onClick={() => changeMonth(1)}
          >
            »
          </button>
        </div>
        <div className="calendar-grid">
          {WEEKDAYS.map((weekday) => (
            <div key={weekday} className="calendar-weekday">
              {weekday}
            </div>
          ))}
          {Array.from({ length: firstWeekday }, (_, i) => (
            <div key={`blank-${i}`} className="calendar-day calendar-day-blank" />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const key = dateKey(year, month, day);
            const event = eventsByDate.get(key);
            if (!event) {
              return (
                <div key={key} className="calendar-day">
                  {day}
                </div>
              );
            }
            return (
              <button
                key={key}
                className="calendar-day calendar-day-event"
                aria-label={`Event on ${key}`}
                onMouseEnter={() => setHoveredDate(key)}
                onMouseLeave={() => setHoveredDate(null)}
                onFocus={() => setHoveredDate(key)}
                onBlur={() => setHoveredDate(null)}
              >
                {day}
                {hoveredDate === key && <EventTooltip event={event} />}
              </button>
            );
          })}
        </div>
        <nav className="calendar-nav">
          <Link href="/" className="calendar-home-link">
            « BACK TO FILES
          </Link>
        </nav>
      </div>
    </div>
  );
}

function EventTooltip({ event }: { event: BookClubEvent }) {
  return (
    <div className="event-tooltip" role="tooltip">
      <div className="event-tooltip-title">{event.bookTitle}</div>
      {event.bookAuthor && (
        <div className="event-tooltip-author">{event.bookAuthor}</div>
      )}
      <dl className="event-tooltip-details">
        {event.time && (
          <>
            <dt>TIME</dt>
            <dd>{event.time}</dd>
          </>
        )}
        {event.location && (
          <>
            <dt>PLACE</dt>
            <dd>{event.location}</dd>
          </>
        )}
        {event.readThrough && (
          <>
            <dt>READ THRU</dt>
            <dd>{event.readThrough}</dd>
          </>
        )}
      </dl>
    </div>
  );
}
