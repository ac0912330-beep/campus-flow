import { useState } from 'react';
import { Calendar, Check, Code2, MapPin, Users } from 'lucide-react';
import { INITIAL_CAMPUS_EVENTS } from '../data/seedData';
import type { CampusEvent, CampusState, EventCategory } from '../types';

const EVENT_CATEGORIES: ('All' | EventCategory)[] = ['All', 'Tech', 'Cultural', 'Sports', 'Academic'];

interface EventsViewProps {
  state: CampusState;
  onToggleRsvp: (eventId: string) => void;
}

function EventCover({ event }: { event: CampusEvent }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (event.imageUrl && !imgFailed) {
    return (
      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={event.imageUrl}
          alt={event.title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Stylized fallback banner (used for HackSprint & any failed image slot)
  const palette =
    event.category === 'Tech'
      ? 'from-slate-900 via-indigo-950 to-indigo-900 text-indigo-100'
      : event.category === 'Academic'
        ? 'from-slate-800 via-slate-900 to-indigo-950 text-slate-100'
        : event.category === 'Sports'
          ? 'from-sky-900 via-slate-900 to-emerald-950 text-sky-100'
          : 'from-indigo-950 via-slate-900 to-slate-800 text-amber-100';

  return (
    <div
      className={`aspect-[4/3] w-full bg-gradient-to-br ${palette} p-5 flex flex-col justify-between relative overflow-hidden`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 80% 20%, rgba(129, 140, 248, 0.5), transparent 55%), linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: 'auto, 28px 28px, 28px 28px',
        }}
      />
      <div className="relative z-10 flex items-center justify-between text-xs opacity-85">
        <span>{event.category}</span>
        <span className="font-mono">{event.date}</span>
      </div>
      <div className="relative z-10 flex items-end justify-between gap-4">
        <p className="font-display font-bold text-xl leading-tight max-w-[220px]">{event.title}</p>
        <Code2 className="w-8 h-8 opacity-60 shrink-0" />
      </div>
    </div>
  );
}

export function EventsView({ state, onToggleRsvp }: EventsViewProps) {
  const [filter, setFilter] = useState<'All' | EventCategory>('All');

  const events = INITIAL_CAMPUS_EVENTS.filter((e) =>
    filter === 'All' ? true : e.category === filter
  );

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Campus Events & Notices
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Hackathons, workshops, cultural nights, and official examination updates
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 overflow-x-auto max-w-full">
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                filter === cat
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {events.map((event) => {
          const isRsvped = state.rsvpedEventIds.includes(event.id);
          const attendeeTotal = event.attendeesCount + (isRsvped ? 1 : 0);

          return (
            <article
              key={event.id}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <EventCover event={event} />
                <div className="p-5 space-y-2.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-indigo-600 dark:text-indigo-400">
                      {event.category}
                    </span>
                    {' · '}
                    {event.organizer}
                  </p>

                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white leading-snug">
                    {event.title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {event.description}
                  </p>

                  <div className="pt-2 space-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {event.date} · {event.time}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{event.location}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  <Users className="w-3.5 h-3.5" />
                  {attendeeTotal} going
                </span>

                <button
                  type="button"
                  onClick={() => onToggleRsvp(event.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isRsvped
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {isRsvped ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Going
                    </>
                  ) : (
                    'RSVP / Interested'
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
