import { Link } from 'react-router-dom';
import { PublicPage } from './PublicPage';

export default function SupportPage() {
  return (
    <PublicPage
      title="Support & resources"
      description="Get fast answers, contact the NetaWin team, and find compliance support for campaign registration workflows."
      ctaLabel="Register now"
      ctaTo="/register"
    >
      <div className="space-y-12">
        <div>
          <p className="neta-slogan">Support that keeps registration, payments, and campaign trust moving forward.</p>
          <p className="neta-hero-quote mt-2">Fast guidance for plan selection, candidate activation, and DPDP/KYC compliance.</p>
        </div>

        <section className="grid gap-6 rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm sm:grid-cols-[1.4fr_0.8fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Support for every campaign stage</p>
            <h2 className="mt-4 text-3xl font-semibold text-surface-950">From registration to compliance, we help you move forward with confidence.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-surface-600">
              NetaWin support helps candidates, campaign teams, and voters understand registration, payment, consent, and public portal policies. Use this page to access guidance, submit inquiries, and find the right resources.
            </p>
          </div>
          <div className="space-y-4 rounded-[1.5rem] bg-white p-6 shadow-sm">
            <div className="rounded-3xl bg-primary-50 p-5">
              <p className="text-sm font-semibold text-primary-900">Need help now?</p>
              <p className="mt-2 text-sm text-surface-600">Email support@netawin.example.com or call +91 98765 43210 for urgent campaign registration, payment, and candidate verification support.</p>
            </div>
            <div className="rounded-3xl bg-primary-50 p-5">
              <p className="text-sm font-semibold text-primary-900">Response time</p>
              <p className="mt-2 text-sm text-surface-600">We aim to respond within 24 hours on business days.</p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          {[
            {
              title: 'Registration help',
              body: 'Plan selection, payment-gated candidate onboarding, and campaign activation support for public pages.',
              action: '/register',
            },
            {
              title: 'Compliance guidance',
              body: 'DPDP, privacy, anti-fraud registration, and KYC policy support for campaign operations.',
              action: '/legal/dpdp',
            },
            {
              title: 'Consent management',
              body: 'Guides for voter consent, withdrawal, and data rights through the public portal.',
              action: '/consent/self-service',
            },
          ].map((card) => (
            <article key={card.title} className="rounded-[2rem] border border-surface-200 bg-white p-6 shadow-sm hover:border-primary-500 transition">
              <h3 className="text-lg font-semibold text-surface-950">{card.title}</h3>
              <p className="mt-3 text-sm leading-7 text-surface-600">{card.body}</p>
              <Link className="mt-5 inline-flex items-center text-sm font-semibold text-primary-600 hover:underline" to={card.action}>
                Explore {card.title.toLowerCase()}
              </Link>
            </article>
          ))}
        </section>

        <section className="rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Popular support topics</p>
              <ul className="space-y-3 text-sm leading-7 text-surface-600">
                <li>How to complete payment and secure candidate onboarding</li>
                <li>Understanding DPDP consent requirements for campaign outreach</li>
                <li>Where to submit a grievance or request campaign support</li>
                <li>How KYC verification unlocks candidate public pages</li>
              </ul>
            </div>
            <div className="rounded-3xl bg-surface-50 p-6 shadow-sm">
              <p className="text-sm font-semibold text-surface-900">Help center</p>
              <div className="mt-4 space-y-3 text-sm text-surface-600">
                <p>Visit our <Link to="/faq" className="text-primary-600 hover:underline">FAQ</Link> for common questions.</p>
                <p>Review our <Link to="/legal/privacy" className="text-primary-600 hover:underline">Privacy Policy</Link> and <Link to="/legal/dpdp" className="text-primary-600 hover:underline">DPDP Policy</Link>.</p>
                <p>Access voter consent management via <Link to="/consent/self-service" className="text-primary-600 hover:underline">Consent Self-Service</Link>.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicPage>
  );
}
