import { Link } from 'react-router-dom';
import { PublicPage } from './PublicPage';

export default function CompliancePage() {
  return (
    <PublicPage
      title="Compliance overview"
      description="Understand how NetaWin meets DPDP, privacy, anti-fraud, and KYC requirements for campaign onboarding and public portal access."
      ctaLabel="Start registration"
      ctaTo="/register"
    >
      <div className="space-y-12">
        <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Compliance overview</p>
          <h2 className="mt-4 text-3xl font-semibold text-surface-950">Built for secure campaign compliance and voter trust.</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-surface-600">
            NetaWin combines policy controls, consent checks, and verification workflows so campaigns can onboard candidates, manage payments, and publish public pages with legal confidence.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          {[
            {
              title: 'DPDP compliance',
              summary: 'Transparency and consent for personal data processing in campaign operations.',
              path: '/compliance/dpdp',
            },
            {
              title: 'Privacy controls',
              summary: 'Data minimization, retention policies, and voter privacy safeguards.',
              path: '/compliance/privacy',
            },
            {
              title: 'Anti-fraud registration',
              summary: 'Payment validation and candidate controls to stop fake campaign accounts.',
              path: '/compliance/anti-fraud',
            },
            {
              title: 'KYC verification',
              summary: 'Identity checks that activate candidate mini-sites and campaign trust.',
              path: '/compliance/kyc',
            },
          ].map((item) => (
            <article key={item.title} className="rounded-[2rem] border border-surface-200 bg-white p-6 shadow-sm hover:border-primary-500 transition">
              <h3 className="text-lg font-semibold text-surface-950">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-surface-600">{item.summary}</p>
              <Link className="mt-5 inline-flex items-center text-sm font-semibold text-primary-600 hover:underline" to={item.path}>
                Learn more
              </Link>
            </article>
          ))}
        </section>

        <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Compliance in practice</p>
              <p className="text-sm leading-7 text-surface-600">
                Campaigns using NetaWin benefit from in-built controls for consent, document verification, and public grievance processes. This helps team managers stay aligned with regulatory expectations while preserving voter trust.
              </p>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-surface-900">Need compliance help?</p>
              <p className="mt-3 text-sm leading-7 text-surface-600">
                Contact our support team for registration guidance, legal compliance questions, or campaign onboarding assistance.
              </p>
              <Link to="/support" className="mt-4 inline-flex items-center rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700">
                Visit support
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PublicPage>
  );
}
