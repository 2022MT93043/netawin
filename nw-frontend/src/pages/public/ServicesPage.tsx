import { Link } from 'react-router-dom';
import { ShieldCheck, MapPin, Sparkles, MessageSquare, CalendarDays, Users, Shield, Newspaper, BarChart3 } from 'lucide-react';
import { PublicPage } from './PublicPage';

const serviceCopyBySlug = {
  'campaign-management': {
    title: 'Campaign command center for political teams',
    summary: 'Plan field teams, track issues, and run campaign operations from one shared dashboard.',
    hover: 'See how campaigns move faster with centralized control.',
    ctaLabel: 'Explore campaign operations',
    icon: ShieldCheck,
  },
  'geo-targeting': {
    title: 'Precise geotargeting for high-impact outreach',
    summary: 'Identify voter hotspots, priority precincts, and local issues with smart map analytics.',
    hover: 'Target the right neighborhoods with data-driven visibility.',
    ctaLabel: 'View geo targeting',
    icon: MapPin,
  },
  'ai-content': {
    title: 'AI content that powers campaign storytelling',
    summary: 'Write speeches, social posts, and voter messaging quickly with compliance-ready workflows.',
    hover: 'Generate persuasive campaign copy in seconds.',
    ctaLabel: 'Create winning content',
    icon: Sparkles,
  },
  'whatsapp-sms': {
    title: 'WhatsApp & SMS outreach built for campaigns',
    summary: 'Deliver personalized, compliant mobile messages to supporters across WhatsApp and SMS channels.',
    hover: 'Reach voters where they read and respond fastest.',
    ctaLabel: 'Start mobile outreach',
    icon: MessageSquare,
  },
  'election-day': {
    title: 'Election day coordination and turnout tracking',
    summary: 'Manage poll teams, issue updates, and live turnout operations on the day that matters.',
    hover: 'Keep teams aligned through election day.',
    ctaLabel: 'Prepare election day',
    icon: CalendarDays,
  },
  'volunteer-network': {
    title: 'Volunteer network for rapid campaign mobilization',
    summary: 'Assign tasks, schedule events, and engage volunteers with real-time outreach shifts.',
    hover: 'Mobilize supporters with clear action and event invites.',
    ctaLabel: 'Activate volunteer teams',
    icon: Users,
  },
  compliance: {
    title: 'Compliance workflows for DPDP and KYC',
    summary: 'Capture consent, verify identity, and maintain campaign compliance with built-in verification.',
    hover: 'Secure every supporter journey with compliance controls.',
    ctaLabel: 'Review compliance flows',
    icon: Shield,
  },
  'press-media': {
    title: 'Press and media publishing for campaigns',
    summary: 'Share candidate announcements, event coverage, and campaign news with one public newsroom.',
    hover: 'Publish updates that keep media and supporters informed.',
    ctaLabel: 'Launch media updates',
    icon: Newspaper,
  },
  analytics: {
    title: 'Campaign analytics that reveal voter trends',
    summary: 'Track engagement, sentiment, and field results with dashboards built for political teams.',
    hover: 'Measure the impact of every outreach effort.',
    ctaLabel: 'Analyze campaign metrics',
    icon: BarChart3,
  },
} as const;

const services = Object.entries(serviceCopyBySlug).map(([slug, service]) => ({
  slug,
  ...service,
}));

const highlights = [
  {
    title: 'Unified campaign operations',
    description: 'Bring team planning, outreach, and compliance into one consistent portal.',
  },
  {
    title: 'Public-facing tools',
    description: 'Launch candidate mini-sites, event pages, and press portals immediately.',
  },
  {
    title: 'Tailored service bundles',
    description: 'Choose the combination of tools your campaign needs today and scale as you grow.',
  },
];

export default function ServicesPage() {
  return (
    <PublicPage
      title="Services"
      description="Explore NetaWin services designed for campaign managers, political teams, and candidate operations."
      ctaLabel="Compare plans"
      ctaTo="/plans/compare"
    >
      <div className="mb-6">
        <p className="neta-slogan">Campaign services for every election need.</p>
        <p className="neta-hero-quote mt-2">Services that help candidates, teams, and organizations launch with confidence.</p>
      </div>
      <div className="mt-10 space-y-10">
        <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-10 shadow-sm">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Service portfolio</p>
              <h2 className="mt-4 text-3xl font-semibold text-surface-950">Modern campaign tools for every stage of public outreach.</h2>
              <p className="mt-3 text-sm text-surface-600">Build campaign operations, field outreach, media, and compliance in one platform designed for verified candidate journeys.</p>
              <p className="mt-5 text-base leading-8 text-surface-600">
                From field operations to media publishing and consent workflows, these services help political teams deliver voter-facing campaign experiences with speed, trust, and measurable outcomes.
              </p>
            </div>
            <div className="rounded-[1.75rem] bg-white p-8 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Why choose NetaWin</p>
              <ul className="mt-6 space-y-4 text-sm text-surface-600">
                <li>Fast plan-based onboarding for campaigns.</li>
                <li>Built-in KYC and anti-fraud protection.</li>
                <li>Public mini-sites and event publishing included.</li>
              </ul>
              <div className="mt-6">
                <Link to="/pricing" className="neta-cta">See pricing & start</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <Link
                  key={service.slug}
                  to={`/services/${service.slug}`}
                  className="group flex flex-col justify-between rounded-[1.75rem] border border-surface-200 bg-white p-7 text-left shadow-sm transition hover:border-primary-500 hover:shadow-lg"
                >
                  <div>
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 transition group-hover:bg-primary-100">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-surface-950">{service.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-surface-600">{service.summary}</p>
                    <p className="mt-4 text-sm text-surface-500 opacity-0 transition duration-200 group-hover:opacity-100">
                      {service.hover}
                    </p>
                  </div>
                  <div className="mt-6">
                    <span className="inline-flex items-center rounded-full border border-surface-200 bg-surface-100 px-3 py-2 text-sm font-semibold text-primary-700 transition group-hover:border-primary-500 group-hover:bg-primary-50">
                      {service.ctaLabel}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <aside className="space-y-6 rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Featured capabilities</p>
              <div className="mt-6 space-y-4 text-sm text-surface-600">
                <p>Launch a campaign site, publish media, and coordinate election-day teams with a single secure platform.</p>
                <p>Choose the services that match your field strategy, voter outreach cadence, and compliance posture.</p>
              </div>
            </div>
            <div className="rounded-[1.75rem] bg-primary-50 p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Service highlights</p>
              <ul className="mt-5 space-y-4 text-sm text-surface-700">
                {highlights.map((item) => (
                  <li key={item.title} className="rounded-3xl bg-white p-4 shadow-sm">
                    <p className="font-semibold text-surface-950">{item.title}</p>
                    <p className="mt-2 text-surface-600">{item.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </section>

        <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-10 shadow-sm">
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              { title: 'Public site launch', subtitle: 'Share your campaign story publicly in minutes.' },
              { title: 'Volunteer command', subtitle: 'Keep teams, tasks, and rallies aligned.' },
              { title: 'Compliance support', subtitle: 'KYC, DPDP, and anti-fraud on every registration.' },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl bg-white p-6 shadow-sm">
                <p className="text-sm font-semibold text-surface-950">{item.title}</p>
                <p className="mt-3 text-sm text-surface-600">{item.subtitle}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PublicPage>
  );
}
