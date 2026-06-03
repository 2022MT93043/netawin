import { Award, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { PublicPage } from './PublicPage';

const values = [
  {
    title: 'Trust first',
    description: 'Protect voter privacy, candidate verification, and campaign consent at every stage.',
    icon: ShieldCheck,
  },
  {
    title: 'Action oriented',
    description: 'Move from strategy to volunteer activation, digital outreach, and election-day execution.',
    icon: Sparkles,
  },
  {
    title: 'Built for scale',
    description: 'Support local registrations and statewide campaign operations with the same secure portal.',
    icon: Users,
  },
  {
    title: 'Campaign-ready',
    description: 'Combine pay-first onboarding, public mini-sites, and compliance workstreams in one platform.',
    icon: Award,
  },
];

export default function AboutPage() {
  return (
    <PublicPage
      title="About NetaWin"
      description="NetaWin helps candidates, parties, and campaign organizers launch public-facing campaign services with secure registration, compliance, and outreach tools."
      ctaLabel="Explore pricing"
      ctaTo="/pricing"
    >
      <div className="space-y-10">
        <div>
          <p className="neta-slogan">Built for campaigns that need trust and speed.</p>
          <p className="neta-hero-quote mt-2">NetaWin empowers campaign teams with secure onboarding, volunteer coordination, and public portal transparency.</p>
        </div>

        <section className="rounded-[2rem] border border-surface-200 bg-white p-10 shadow-sm">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Founder message</p>
              <h2 className="mt-4 text-3xl font-semibold text-surface-950">Campaign tools built for public trust and modern election teams.</h2>
              <p className="mt-5 text-base leading-8 text-surface-600">
                NetaWin was built to give campaign teams a modern, trusted platform for public engagement and secure candidate registration. We believe every campaign deserves fast onboarding, clear compliance controls, and a public portal that helps voters connect with candidates confidently.
              </p>
              <p className="mt-5 text-base leading-8 text-surface-600 font-medium">
                हमने NetaWin एक ऐसे मंच के रूप में बनाया है जो अभियान टीमों को तेज पंजीकरण, पारदर्शी संवाद, और सुरक्षित अनुपालन नियंत्रण प्रदान करता है। हमारा लक्ष्य है कि उम्मीदवार और संगठन विश्वास के साथ जनता तक पहुंच सकें।
              </p>
            </div>
            <div className="rounded-[1.75rem] bg-primary-50 p-8">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Timeline</p>
              <div className="mt-6 space-y-5 text-sm text-surface-600">
                <div>
                  <p className="font-semibold text-surface-950">2023</p>
                  <p>Launched the first candidate payment-gated registration workflow for campaign teams.</p>
                </div>
                <div>
                  <p className="font-semibold text-surface-950">2024</p>
                  <p>Added volunteer coordination, geo-targeting, and media publishing for public campaigns.</p>
                </div>
                <div>
                  <p className="font-semibold text-surface-950">2025</p>
                  <p>Expanded to DPDP and KYC-ready compliance workflows for election readiness.</p>
                </div>
                <div>
                  <p className="font-semibold text-surface-950">2026</p>
                  <p>Introduced public portal pages, analytics dashboards, and campaign service bundles.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.9fr]">
          <div className="space-y-10">
            <section className="rounded-[2rem] border border-surface-200 bg-primary-50 p-10 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Why NetaWin</p>
              <h2 className="mt-4 text-3xl font-semibold text-surface-950">Campaign operations built for public trust, speed, and scale.</h2>
              <p className="mt-5 text-base leading-8 text-surface-600">
                NetaWin combines candidate registration, campaign communications, and field-ready workflows in one modern public portal. Our mission is to remove friction from campaign launch, secure every step with compliance controls, and keep every stakeholder accountable.
              </p>
            </section>

            <section className="grid gap-6 sm:grid-cols-2">
              {values.map((value) => {
                const Icon = value.icon;
                return (
                  <div key={value.title} className="rounded-[1.75rem] border border-surface-200 bg-white p-6 shadow-sm">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-surface-950">{value.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-surface-600">{value.description}</p>
                  </div>
                );
              })}
            </section>
          </div>

          <aside className="space-y-6">
            <div className="rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Built for campaign teams</p>
              <div className="mt-6 space-y-4 text-sm leading-7 text-surface-600">
                <p>Launch public campaign tools with secure candidate registration, voter-facing event pages, and volunteer coordination — all from a single portal.</p>
                <p>Keep every stakeholder aligned with transparent workflows, audit-ready consent, and intelligent outreach support.</p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-primary-500 bg-primary-50 p-8 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Trusted outcomes</p>
              <ul className="mt-6 space-y-4 text-sm text-surface-700">
                <li>Faster campaign onboarding for candidates and volunteers.</li>
                <li>Reduced fraud risk through pay-first verification.</li>
                <li>Clear voter-facing pages for press, events, and consent.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </PublicPage>
  );
}
