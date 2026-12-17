import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { Spinner } from '../components/Spinner';
import { ACTIVE_STATUSES } from '../utils/constants';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export default function Calendar() {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/applications', { params: { limit: 50, sort: 'deadline' } }),
      api.get('/interviews'),
    ])
      .then(([appRes, ivRes]) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const deadlineEvents = appRes.data.items
          .filter((app) => app.deadline)
          .map((app) => {
            const date = new Date(app.deadline);
            return {
              id: `d-${app._id}`,
              date,
              type: 'deadline',
              title: `${app.company} deadline`,
              link: `/applications/${app._id}`,
              overdue: date < today && ACTIVE_STATUSES.includes(app.status),
            };
          });

        const interviewEvents = ivRes.data.interviews.map((iv) => ({
          id: `i-${iv._id}`,
          date: new Date(iv.scheduledAt),
          type: 'interview',
          title: `${iv.application?.company || 'Interview'}: ${iv.roundName}`,
          link: iv.application ? `/applications/${iv.application._id}` : null,
          overdue: false,
        }));

        setEvents([...deadlineEvents, ...interviewEvents]);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const cells = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, monthIndex, i + 1)),
  ];

  const eventsByDay = {};
  events.forEach((ev) => {
    const key = dayKey(ev.date);
    (eventsByDay[key] = eventsByDay[key] || []).push(ev);
  });

  const today = new Date();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Calendar</h1>
          <p className="text-sm text-slate-500">Application deadlines and interview schedules.</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary" onClick={() => setMonth(new Date(year, monthIndex - 1, 1))} aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
          <span className="w-40 text-center font-medium text-slate-900">
            {month.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <button className="btn-secondary" onClick={() => setMonth(new Date(year, monthIndex + 1, 1))} aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="flex gap-4 text-xs text-slate-600">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-indigo-500" /> Deadline</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Interview</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Overdue</span>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-medium uppercase text-slate-500">
            {WEEKDAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
          </div>
        )}
        {!loading && (
          <div className="grid grid-cols-7">
            {cells.map((date, idx) => {
              if (!date) return <div key={`empty-${idx}`} className="min-h-24 border-b border-r border-slate-100 bg-slate-50/60" />;

              const dayEvents = eventsByDay[dayKey(date)] || [];
              const isToday = dayKey(date) === dayKey(today);

              return (
                <div key={dayKey(date)} className="min-h-24 border-b border-r border-slate-100 p-1.5">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                      isToday ? 'bg-indigo-600 font-semibold text-white' : 'text-slate-700'
                    }`}
                  >
                    {date.getDate()}
                  </span>
                  <div className="mt-1 space-y-1">
                    {dayEvents.slice(0, 3).map((ev) => {
                      const color = ev.overdue
                        ? 'bg-red-50 text-red-700'
                        : ev.type === 'interview'
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-indigo-50 text-indigo-700';
                      const chip = (
                        <span className={`block truncate rounded px-1.5 py-0.5 text-[11px] ${color}`} title={ev.title}>
                          {ev.title}
                        </span>
                      );
                      return ev.link ? <Link key={ev.id} to={ev.link}>{chip}</Link> : <div key={ev.id}>{chip}</div>;
                    })}
                    {dayEvents.length > 3 && (
                      <span className="block px-1 text-[11px] text-slate-500">+{dayEvents.length - 3} more</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
