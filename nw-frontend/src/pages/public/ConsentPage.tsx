import { Link } from 'react-router-dom';
import { PublicPage } from './PublicPage';

export default function ConsentPage() {
  return (
    <PublicPage
      title="Consent & data rights"
      description="Learn how NetaWin protects voter permissions, campaign messaging, and data privacy across public portals."
      ctaLabel="Manage consent"
      ctaTo="/consent/self-service"
    >
      <div className="space-y-12">
        <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Consent & privacy</p>
          <h2 className="mt-4 text-3xl font-semibold text-surface-950">Voters control what campaigns can say and do with their details.</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-surface-600">
            NetaWin gives voters clear consent categories, easy withdrawal options, and a transparent record of campaign communications. Every permission is logged so campaigns can stay compliant and trusted.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          {[
            {
              title: 'Clear consent categories',
              body: 'Campaigns only contact you for the communication types you agree to receive.',
            },
            {
              title: 'Withdraw anytime',
              body: 'You can revoke consent for messages, volunteer outreach, or surveys in one place.',
            },
            {
              title: 'Privacy rights',
              body: 'Request access, correction, or erasure of your data through our consent portal.',
            },
          ].map((item) => (
            <article key={item.title} className="rounded-[2rem] border border-surface-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-surface-950">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-surface-600">{item.body}</p>
            </article>
          ))}
        </section>

        <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-surface-950">What consent covers</h3>
            <ul className="space-y-3 text-sm leading-7 text-surface-600">
              <li><span className="font-semibold text-surface-900">Campaign messages</span> – news, updates, and public announcements.</li>
              <li><span className="font-semibold text-surface-900">Volunteer outreach</span> – invitations to campaign events, door-to-door, or field support.</li>
              <li><span className="font-semibold text-surface-900">Survey and feedback</span> – opinion polling, registration requests, and public consultation.</li>
            </ul>
            <p className="text-sm leading-7 text-surface-600">
              Use the <Link to="/consent/self-service" className="text-primary-600 hover:underline">Consent Self-Service page</Link> to see which campaigns have your permission and update your communication preferences instantly.
            </p>
          </div>
        </section>
      </div>
    </PublicPage>
  );
}
