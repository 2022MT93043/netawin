import { PublicPage } from './PublicPage';
import { Link } from 'react-router-dom';

export default function UsageTermsPage() {
  return (
    <PublicPage
      title="Usage terms"
      description="Learn the rules that govern your use of the NetaWin public portal and campaign services."
      ctaLabel="Get started"
      ctaTo="/register"
    >
      <div className="space-y-12">
        <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Usage terms</p>
          <h2 className="mt-4 text-3xl font-semibold text-surface-950">Your agreement with NetaWin for public portal access.</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-surface-600">
            These terms describe acceptable use, responsibilities, and legal commitments when using NetaWin for campaign registration, candidate pages, consent management, and public engagement.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          {[
            {
              title: 'Acceptable use',
              body: 'Use NetaWin only for lawful campaign activities and genuine voter engagement. Do not upload harmful, misleading, or prohibited content through public pages or consent workflows.',
            },
            {
              title: 'Account obligations',
              body: 'Maintain accurate registration details, protect your authentication credentials, and complete KYC validation to keep your public portal access active.',
            },
            {
              title: 'Privacy and data',
              body: 'Respect voter privacy and consent directives. Follow NetaWin data policies and do not misuse personal information collected via campaign or candidate onboarding.',
            },
            {
              title: 'Service limitations',
              body: 'NetaWin provides campaign tools and public pages as-is. We may limit or suspend access if terms are violated, including anti-fraud and compliance safeguards.',
            },
          ].map((panel) => (
            <article key={panel.title} className="rounded-[2rem] border border-surface-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-surface-950">{panel.title}</h3>
              <p className="mt-3 text-sm leading-7 text-surface-600">{panel.body}</p>
            </article>
          ))}
        </section>

        <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-surface-950">Key terms at a glance</h3>
            <ul className="space-y-3 text-sm leading-7 text-surface-600">
              <li><span className="font-semibold text-surface-900">Permitted use:</span> campaign management, public candidate pages, consent and support workflows.</li>
              <li><span className="font-semibold text-surface-900">Forbidden use:</span> impersonation, fraud, hate speech, and any use that violates DPDP or campaign finance rules.</li>
              <li><span className="font-semibold text-surface-900">Data rights:</span> voters and stakeholders may withdraw consent, request access, or ask for erasure via the consent portal.</li>
              <li><span className="font-semibold text-surface-900">Support:</span> use the <Link to="/support" className="text-primary-600 hover:underline">support center</Link> for questions or disputes.</li>
            </ul>
          </div>
        </section>

        <section className="rounded-[2rem] bg-gradient-to-r from-primary-600 to-sky-500 p-8 text-white shadow-lg">
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">Need help understanding these terms?</h3>
            <p className="text-sm leading-7 text-white/90">
              Contact support or read our compliance pages to get a full picture of how NetaWin protects voter rights and campaign accountability.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/support" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-primary-700">
                Visit support
              </Link>
              <Link to="/legal/privacy" className="rounded-full border border-white px-5 py-3 text-sm font-semibold text-white">
                Read privacy policy
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PublicPage>
  );
}
