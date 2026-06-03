import { Link, Outlet, useParams } from 'react-router-dom';
import { PublicPage } from './PublicPage';

const sections = [
  { label: 'Press Kit', to: 'press-kit' },
  { label: 'Events', to: 'events' },
  { label: 'Grievance', to: 'grievance' },
  { label: 'Consent', to: 'consent' },
  { label: 'Media', to: 'media' },
  { label: 'Volunteer', to: 'volunteer' },
];

export default function CandidatePublicPage() {
  const { slug } = useParams<{ slug: string }>();
  const friendlyName = slug?.replace(/-/g, ' ').replace(/\b\w/g, (match) => match.toUpperCase()) || 'Candidate';

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <PublicPage
        title={`${friendlyName} Mini-Site`}
        description={`Public campaign mini-site for ${friendlyName}, including press updates, volunteer signups, consent info, and event notices.`}
        ctaLabel="Share this page"
        ctaTo={`/candidate/${slug}/press-kit`}
      >
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-6 rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Campaign mini-site</p>
              <h2 className="mt-4 text-2xl font-semibold text-surface-950">A verified public page for campaign updates and community action.</h2>
              <p className="mt-4 text-sm leading-7 text-surface-600">
                This page helps voters, volunteers, media, and supporters access official campaign content, sign up for events, and understand consent rights.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                'Official press releases',
                'Upcoming campaign events',
                'Volunteer sign-up forms',
                'Consent and feedback tools',
              ].map((item) => (
                <div key={item} className="rounded-3xl bg-white p-4 text-sm text-surface-600 shadow-sm">
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Explore this site</p>
            <div className="mt-6 space-y-3">
              {sections.map((section) => (
                <Link
                  key={section.to}
                  to={section.to}
                  className="block rounded-3xl border border-surface-200 bg-surface-50 px-5 py-4 text-sm font-semibold text-surface-900 transition hover:border-primary-500 hover:bg-white"
                >
                  {section.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </PublicPage>

      <div className="mt-12">
        <Outlet />
      </div>
    </div>
  );
}
