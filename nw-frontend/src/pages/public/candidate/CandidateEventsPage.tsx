import { PublicPage } from '../PublicPage';
import CandidateSeo from './CandidateSeo';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiClient, extractData } from '@/services/api';
import { Spinner } from '@/components/ui';

interface CalendarEventItem {
  id: string;
  type: string;
  title: string;
  description?: string | null;
  date: string;
  endDate?: string | null;
  venue?: string | null;
  geoLat?: number | null;
  geoLng?: number | null;
  crowdEstimate?: number | null;
  status?: string | null;
  metadata?: Record<string, any> | null;
}

const eventTypeLabels: Record<string, string> = {
  RALLY: 'Rally',
  TOWNHALL: 'Townhall',
  FUNDRAISER: 'Fundraiser',
  VOLUNTEER_DRIVE: 'Volunteer drive',
  PLEDGE_MEET: 'Pledge meet',
  OTHER: 'Other event',
};

function formatDateRange(start: string, end?: string) {
  const startDate = new Date(start);
  const formattedStart = startDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  if (!end) return formattedStart;
  const endDate = new Date(end);
  return `${formattedStart} → ${endDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

export default function CandidateEventsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const name = slug?.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) || 'Candidate';

  const { data, isLoading, error } = useQuery<CalendarEventItem[]>({
    queryKey: ['candidate-events', slug],
    queryFn: async () => {
      const response = await apiClient.get(`/candidate/public/${slug}/events`);
      return extractData<CalendarEventItem[]>(response);
    },
    enabled: Boolean(slug),
  });

  return (
    <PublicPage title={`Events — ${name}`} description={`Upcoming public campaign events for ${name}.`} ctaTo={`/candidate/${slug}`}>
      <CandidateSeo name={name} description={`Upcoming events for ${name}.`} url={window.location.href} />

      {isLoading ? (
        <div className="rounded-[2rem] bg-surface-50 p-10 text-center">
          <Spinner className="mx-auto" />
          <p className="mt-4 text-sm text-surface-600">Loading upcoming events...</p>
        </div>
      ) : error ? (
        <div className="rounded-[2rem] border border-red-200 bg-red-50 p-8 text-sm text-red-700">
          Unable to load events at the moment. Please check back later.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-surface-950">Upcoming campaign events</h2>
            <p className="mt-3 text-sm leading-7 text-surface-600">Stay informed about public events, rallies, and volunteer drives. RSVP when available or sign up to support the campaign in person.</p>
          </div>

          <div className="grid gap-6">
            {data?.length ? (
              data.map((event) => {
                const mapQuery = event.geoLat && event.geoLng
                  ? `https://www.google.com/maps/search/?api=1&query=${event.geoLat},${event.geoLng}`
                  : event.venue
                    ? `https://www.google.com/maps/search/${encodeURIComponent(event.venue)}`
                    : undefined;
                const rsvpUrl = event.metadata?.rsvpUrl || `/candidate/${slug}/volunteer`;

                return (
                  <article key={event.id} className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">{eventTypeLabels[event.type] || event.type || 'Public event'}</p>
                        <h3 className="mt-3 text-xl font-semibold text-surface-950">{event.title}</h3>
                        <p className="mt-2 text-sm text-surface-600">{formatDateRange(event.date, event.endDate)}</p>
                      </div>
                      <span className="inline-flex items-center rounded-full bg-surface-200 px-4 py-2 text-xs font-semibold text-surface-700">
                        {event.status?.toLowerCase() === 'confirmed' ? 'Confirmed' : event.status?.toLowerCase() === 'cancelled' ? 'Cancelled' : 'Planned'}
                      </span>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                      <div className="space-y-3 rounded-3xl bg-white p-5">
                        <p className="text-sm font-semibold text-surface-900">Location</p>
                        <p className="text-sm text-surface-600">{event.venue || 'Venue details coming soon'}</p>
                        {event.crowdEstimate ? (
                          <p className="text-sm text-surface-600">Expected crowd: {event.crowdEstimate.toLocaleString()}</p>
                        ) : null}
                      </div>
                      <div className="space-y-3 rounded-3xl bg-white p-5">
                        <p className="text-sm font-semibold text-surface-900">Participation</p>
                        <p className="text-sm text-surface-600">Public attendees are welcome for this event. Volunteers can also register to support the campaign.</p>
                        <div className="flex flex-wrap gap-3">
                          {mapQuery ? (
                            <a
                              href={mapQuery}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-full border border-surface-200 bg-surface-100 px-4 py-2 text-sm font-semibold text-surface-900 transition hover:border-primary-500"
                            >
                              View on map
                            </a>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => navigate(`/candidate/${slug}/volunteer`)}
                            className="rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-700"
                          >
                            RSVP / Volunteer
                          </button>
                        </div>
                      </div>
                    </div>

                    {event.description ? (
                      <div className="mt-6 rounded-3xl bg-white p-5 text-sm leading-7 text-surface-600">
                        <p>{event.description}</p>
                      </div>
                    ) : null}
                  </article>
                );
              })
            ) : (
              <div className="rounded-[2rem] border border-dashed border-surface-200 bg-white p-10 text-center text-sm text-surface-600">
                No public events are scheduled yet. Check back soon for campaign rallies and voter meetings.
              </div>
            )}
          </div>
        </div>
      )}
    </PublicPage>
  );
}
