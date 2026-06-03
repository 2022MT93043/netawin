import { Link } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { ArrowRight, ShieldCheck, Sparkles, Globe, MapPin, Users, Flag, Building, BookOpen, MessageSquare, CalendarDays, Shield, Newspaper, BarChart3, TrendingUp, Zap } from 'lucide-react';
import { Carousel } from '@/components/ui/Carousel';
import { TestimonialCard, type TestimonialData } from '@/components/ui/TestimonialCard';

const electionDate = new Date('2026-07-15T00:00:00');

function formatCountdown(deadline: Date) {
  const now = new Date();
  const delta = Math.max(0, deadline.getTime() - now.getTime());
  const days = Math.floor(delta / (1000 * 60 * 60 * 24));
  const hours = Math.floor((delta / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((delta / (1000 * 60)) % 60);
  return `${days}d ${hours}h ${minutes}m`;
}

const features = [
  {
    icon: <ShieldCheck className="h-5 w-5 text-primary-600" />,
    title: 'Pay-first candidate onboarding',
    description: 'Secure campaign registration with upfront payment, KYC verification, and trusted public page launch.',
  },
  {
    icon: <MapPin className="h-5 w-5 text-primary-600" />,
    title: 'Geo-targeted teams',
    description: 'Optimize booth and precinct coverage with voter heatmaps, field assignments, and region-specific campaigns.',
  },
  {
    icon: <Sparkles className="h-5 w-5 text-primary-600" />,
    title: 'AI-powered content',
    description: 'Create campaign copy, press notes, and outreach messaging in minutes with smart writing tools.',
  },
  {
    icon: <Globe className="h-5 w-5 text-primary-600" />,
    title: 'Public candidate pages',
    description: 'Launch branded mini-sites for candidates, media, events, consent, and grievance intake.',
  },
];

const metrics = [
  { value: '4.9/5', label: 'Campaign satisfaction' },
  { value: '35%', label: 'Faster volunteer onboarding' },
  { value: '98%', label: 'Compliance readiness' },
];

const supportSegments = [
  {
    title: 'Gram Panchayat',
    description: 'Village-level candidate onboarding, local outreach, and community campaign pages.',
    icon: <MapPin className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'MLA Constituencies',
    description: 'Constituency mobilization, booth coordination, and local media support.',
    icon: <Flag className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'MP Campaigns',
    description: 'District-wide volunteer networks, election logistics, and large-scale visibility.',
    icon: <Globe className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'Organizations',
    description: 'Party offices, NGOs, and institutional teams running campaign operations.',
    icon: <Building className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'Schools & Colleges',
    description: 'Campus voter drives, student outreach, and education campaign support.',
    icon: <BookOpen className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'All campaign types',
    description: 'Across elections, advocacy, awareness, and civic engagement campaigns.',
    icon: <Users className="h-5 w-5 text-primary-600" />,
  },
];

const serviceHighlights = [
  {
    title: 'Campaign management',
    slug: '/services/campaign-management',
    description: 'Manage teams, tasks, and campaign workflows in one command center.',
    icon: <ShieldCheck className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'Geo targeting',
    slug: '/services/geo-targeting',
    description: 'Use heatmaps and geographic insights to reach the right voters.',
    icon: <MapPin className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'AI content',
    slug: '/services/ai-content',
    description: 'Generate campaign copy, press notes, and outreach messaging fast.',
    icon: <Sparkles className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'WhatsApp & SMS',
    slug: '/services/whatsapp-sms',
    description: 'Send mobile outreach with compliant messaging across WhatsApp and SMS.',
    icon: <MessageSquare className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'Election day',
    slug: '/services/election-day',
    description: 'Coordinate polling teams, real-time issues, and turnout tracking.',
    icon: <CalendarDays className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'Volunteer network',
    slug: '/services/volunteer-network',
    description: 'Recruit and manage volunteers with clear tasks and events.',
    icon: <Users className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'Compliance',
    slug: '/services/compliance',
    description: 'Capture consent and KYC for secure campaign registration.',
    icon: <Shield className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'Press media',
    slug: '/services/press-media',
    description: 'Publish press kits, announcements, and campaign news updates.',
    icon: <Newspaper className="h-5 w-5 text-primary-600" />,
  },
  {
    title: 'Analytics',
    slug: '/services/analytics',
    description: 'Measure outreach, engagement, and field performance clearly.',
    icon: <BarChart3 className="h-5 w-5 text-primary-600" />,
  }
];

const trustLogos = ['Field Teams', 'Media Cells', 'Compliance Units', 'Election Operations'];

const testimonials: TestimonialData[] = [
  {
    id: 1,
    quote: 'NetaWin transformed how we manage campaign registration. The payment-first model eliminated fraud concerns completely.',
    author: 'Priya Sharma',
    role: 'Campaign Manager',
    organization: 'Delhi Election Campaign',
    rating: 5,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
  },
  {
    id: 2,
    quote: 'The volunteer coordination tools are a game-changer. We reduced signup time by 40% and visibility is crystal clear.',
    author: 'Rajesh Kumar',
    role: 'Field Operations Lead',
    organization: 'Maharashtra Campaign',
    rating: 5,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh',
  },
  {
    id: 3,
    quote: 'DPDP compliance was confusing until NetaWin. Now consent management is straightforward and audit-ready.',
    author: 'Anjali Gupta',
    role: 'Compliance Officer',
    organization: 'State Election Office',
    rating: 5,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Anjali',
  },
  {
    id: 4,
    quote: 'The public portal pages for our candidates got instant credibility. Voters trust what they see.',
    author: 'Vikram Patel',
    role: 'Candidate',
    organization: 'Gujarat Local Elections',
    rating: 5,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram',
  },
];

export default function HomePage() {
  const countdownText = useMemo(() => formatCountdown(electionDate), []);
  const [view, setView] = useState<'nomination' | 'victory'>('nomination');

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid gap-14 lg:grid-cols-[1.4fr_0.95fr] lg:items-center">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-3 rounded-full bg-primary-50 px-4 py-2 text-sm font-semibold uppercase tracking-[0.28em] text-primary-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-primary-600" /> Pay-first public portal
          </div>

          <div className="space-y-6">
            <h1 className="text-4xl font-semibold tracking-tight text-surface-950 sm:text-5xl">
              Launch effective voter outreach today.
            </h1>
            <p className="max-w-3xl text-lg leading-8 text-surface-600">
              Activate campaign support from planning to election day with tools for messaging, volunteers, and analytics.
              <span className="block mt-4 text-surface-500">Pay-first registration, KYC, and campaign performance for every election level.</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link to="/register" className="btn-primary">Start my campaign</Link>
            <Link to="/services" className="btn-outline">Build voter lists</Link>
            <Link
              to="/pricing"
              className="inline-flex items-center justify-center rounded-full border border-primary-200 bg-white px-7 py-3 text-base font-semibold text-primary-700 transition hover:bg-primary-50"
            >
              Track performance
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              'Payment-gated registration for verified candidates',
              'DPDP-friendly consent and secure data handling',
              'Local-to-statewide campaigns with field-ready tools',
              'Public portal trust for voters and teams',
            ].map((line) => (
              <div key={line} className="rounded-[1.75rem] border border-surface-200 bg-surface-50 px-5 py-4 text-sm font-medium text-surface-700 shadow-sm">
                {line}
              </div>
            ))}
          </div>

          <section className="mt-10 rounded-[2rem] border border-surface-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.33em] text-primary-600">Campaign support</p>
                <h2 className="mt-3 text-2xl font-semibold text-surface-950">Modern campaign support with smarter local and statewide coverage.</h2>
              </div>
              <p className="max-w-xl text-sm leading-7 text-surface-600">NetaWin supports local, regional, institutional, and student-led campaigns with secure registration, outreach, and transparent public pages.</p>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {supportSegments.map((segment) => (
                <div key={segment.title} className="rounded-[2rem] border border-surface-200 bg-surface-50 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-primary-50 text-primary-600">
                    {segment.icon}
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-surface-950">{segment.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-surface-600">{segment.description}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {metrics.map((metric) => (
              <div key={metric.label} className="rounded-[1.75rem] border border-surface-200 bg-white p-6 shadow-sm">
                <p className="text-3xl font-semibold text-surface-950">{metric.value}</p>
                <p className="mt-2 text-sm text-surface-600">{metric.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="hero-panel rounded-brand overflow-hidden">
            <div className="neta-hero-wrap rounded-brand p-4">
              <img
                alt="Neta hero"
                className="neta-hero-image rounded-brand max-h-[720px] object-contain object-top"
                src={view === 'nomination' ? '/neta-nomination.svg' : '/neta-victory.svg'}
              />
            </div>
            <div className="mt-5 flex flex-wrap gap-3 justify-center">
              <button
                onClick={() => setView('nomination')}
                className={`btn-outline w-full sm:w-auto ${view === 'nomination' ? 'border-primary-600 bg-primary-50 text-primary-900' : ''}`}
              >
                Nomination
              </button>
              <button
                onClick={() => setView('victory')}
                className={`btn-outline w-full sm:w-auto ${view === 'victory' ? 'border-accent-500 bg-accent-50 text-accent-900' : ''}`}
              >
                Victory
              </button>
            </div>
          </div>

          <div className="surface-panel p-8">
            <h2 className="text-xl font-semibold text-surface-950">Trusted by field teams across campaigns</h2>
            <p className="mt-4 text-sm leading-7 text-surface-600">Launch a public portal that supports candidate branding, voter consent, and anti-fraud registration before profiles go live.</p>
          </div>

          <div className="surface-panel p-6">
            <div className="flex items-center gap-3 text-surface-900">
              <Users className="h-5 w-5 text-primary-600" />
              <span className="font-semibold">Public campaign toolkit</span>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-surface-600">
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-primary-600" />
                Secure plan selection and payment before profile creation.
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-primary-600" />
                Candidate mini-sites, press kits, events, and volunteer signup.
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-primary-600" />
                DPDP consent, KYC, and election-day coordination built-in.
              </li>
            </ul>
          </div>

          <div className="rounded-[1.75rem] bg-primary-600 p-6 text-white shadow-lg">
            <p className="text-sm uppercase tracking-[0.3em] text-primary-200">Why NetaWin</p>
            <p className="mt-4 text-lg font-semibold">A public portal designed for modern campaigns and trusted by election teams.</p>
            <p className="mt-3 text-sm leading-7 text-primary-100">Move from prospect registration to payment and voter outreach with one platform that protects compliance and accelerates field execution.</p>
          </div>
        </div>
      </div>

      <div className="mt-16 rounded-[2rem] border border-surface-200 bg-white p-10 shadow-sm">
        <h2 className="text-xl font-semibold text-surface-950">Campaign-ready sections</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-surface-200 p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Onboarding</p>
            <p className="mt-4 text-sm leading-7 text-surface-600">Payment-first registration, plan selection, and secure checkout before any candidate profile is finalized.</p>
          </div>
          <div className="rounded-3xl border border-surface-200 p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Public pages</p>
            <p className="mt-4 text-sm leading-7 text-surface-600">Candidate mini-sites, media kits, event calendars, grievance forms, and voter consent pages.</p>
          </div>
          <div className="rounded-3xl border border-surface-200 p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Election day</p>
            <p className="mt-4 text-sm leading-7 text-surface-600">Volunteer management, field coordination, and incident reporting for high-stakes campaign execution.</p>
          </div>
        </div>
      </div>

      <div className="mt-12 rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Featured services</p>
            <h2 className="mt-3 text-2xl font-semibold text-surface-950">Jump directly to campaign tools</h2>
          </div>
          <Link to="/services" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
            Explore all services
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {serviceHighlights.map((item) => (
            <Link
              key={item.title}
              to={item.slug}
              className="group block rounded-[1.75rem] border border-surface-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-primary-50 text-primary-600">
                {item.icon}
              </div>
              <h3 className="mt-5 text-lg font-semibold text-surface-950 group-hover:text-primary-600">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-surface-600">{item.description}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary-600 opacity-80 transition group-hover:opacity-100">
                Learn more <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {trustLogos.map((logo) => (
          <div key={logo} className="rounded-3xl border border-surface-200 bg-surface-50 px-6 py-5 text-center text-sm font-semibold text-surface-900 shadow-sm">
            {logo}
          </div>
        ))}
      </div>

      {/* Testimonials Carousel Section */}
      <div className="mt-20 rounded-[2rem] border border-surface-200 bg-gradient-to-br from-primary-50 to-accent-50 p-10 shadow-sm">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Success stories</p>
            <h2 className="mt-3 text-3xl font-semibold text-surface-950">Campaigns launching smarter with NetaWin.</h2>
          </div>
          <p className="max-w-lg text-sm leading-7 text-surface-600">See how campaign teams, field operations, and compliance officers are running faster, more transparent campaigns.</p>
        </div>

        <Carousel
          items={testimonials.map((testimonial) => ({
            id: testimonial.id,
            content: <TestimonialCard testimonial={testimonial} />,
          }))}
          autoplay
          autoplayInterval={6000}
          showDots
          showArrows
          itemsPerView={1}
          gap={16}
          className="rounded-[1.75rem] overflow-hidden"
        />
      </div>
    </section>
  );
}
