import { Link } from 'react-router-dom';
import { PublicPage } from './PublicPage';

export default function ConsentSelfServicePage() {
  return (
    <PublicPage
      title="Consent Self-Service"
      description="Manage campaign permissions, data access requests, and consent withdrawal from a secure public portal."
      ctaLabel="Update consent"
      ctaTo="/register"
    >
      <div className="space-y-12">
        <section className="rounded-[2rem] border border-surface-200 bg-gradient-to-br from-surface-50 via-white to-surface-100 p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Consent self-service</p>
          <h2 className="mt-4 text-3xl font-semibold text-surface-950">Manage permissions for campaign messages, volunteer invites, and surveys.</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-surface-600">
            NetaWin helps voters check which campaigns may contact them, change consent preferences, and remove permissions when they want more privacy.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <article className="rounded-[2rem] border border-surface-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-surface-950">Review permissions</h3>
            <p className="mt-3 text-sm leading-7 text-surface-600">
              See which campaigns are allowed to send you updates, volunteer calls, or survey requests in one secure location.
            </p>
          </article>
          <article className="rounded-[2rem] border border-surface-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-surface-950">Withdraw anytime</h3>
            <p className="mt-3 text-sm leading-7 text-surface-600">
              Revoke consent for specific campaigns or communication categories at any time without extra approval steps.
            </p>
          </article>
          <article className="rounded-[2rem] border border-surface-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-surface-950">Request data rights</h3>
            <p className="mt-3 text-sm leading-7 text-surface-600">
              Request access, correction, or deletion of your data through NetaWin’s consent portal and support channels.
            </p>
          </article>
        </section>

        <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-surface-950">How it works</h3>
              <ul className="space-y-3 text-sm leading-7 text-surface-600">
                <li>Check campaign consent categories for messages, volunteering, and surveys.</li>
                <li>Update or withdraw permissions instantly from the consent dashboard.</li>
                <li>Submit data access, correction, or deletion requests with clear status updates.</li>
              </ul>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-surface-900">Need help?</p>
              <p className="mt-3 text-sm leading-7 text-surface-600">
                If you have questions about what consent means or how your information is used, our support team can guide you.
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
