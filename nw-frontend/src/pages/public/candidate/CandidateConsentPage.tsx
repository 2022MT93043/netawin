import { PublicPage } from '../PublicPage';
import CandidateSeo from './CandidateSeo';
import { useParams, Link } from 'react-router-dom';

export default function CandidateConsentPage() {
  const { slug } = useParams<{ slug: string }>();
  const name = slug?.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()) || 'Candidate';

  return (
    <PublicPage title={`Consent — ${name}`} description={`Consent and data use information for ${name}.`} ctaTo={`/candidate/${slug}`}>
      <CandidateSeo name={name} description={`Consent and data use for ${name}.`} url={window.location.href} />

      <div className="mt-6 space-y-6 rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Consent & data use</p>
          <h2 className="mt-4 text-2xl font-semibold text-surface-950">Manage how this campaign contacts you.</h2>
          <p className="mt-3 text-sm leading-7 text-surface-600">
            By providing your details, you agree to receive campaign updates, event invitations, and volunteer requests from this candidate. You can withdraw or change your preferences anytime.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {[
            {
              title: 'Campaign updates',
              body: 'Receive announcements and news from the campaign when you opt in.',
            },
            {
              title: 'Volunteer contact',
              body: 'Get invited to volunteer activities and campaign events as a supporter.',
            },
            {
              title: 'Feedback and surveys',
              body: 'Participate in opinion polls and issue surveys with explicit consent.',
            },
          ].map((item) => (
            <article key={item.title} className="rounded-[2rem] bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-surface-950">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-surface-600">{item.body}</p>
            </article>
          ))}
        </div>

        <div className="rounded-[2rem] bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-surface-900">Your rights</p>
          <ul className="mt-4 space-y-3 text-sm leading-7 text-surface-600">
            <li>You can withdraw consent for campaign communication at any time.</li>
            <li>You can request access or correction of the data held about you.</li>
            <li>Campaigns must honor your preferences in their outreach and volunteer invites.</li>
          </ul>
          <p className="mt-4 text-sm text-surface-600">
            Learn more about NetaWin’s privacy and consent rules on the <Link to="/legal/privacy" className="text-primary-600 hover:underline">Privacy Policy</Link> page.
          </p>
        </div>
      </div>
    </PublicPage>
  );
}
