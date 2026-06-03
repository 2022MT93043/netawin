import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Layers, ShieldCheck, TrendingUp } from 'lucide-react';
import { PublicPage } from './PublicPage';

const serviceDetails = {
  'campaign-management': {
    title: 'Campaign Management',
    description: 'Manage campaign strategy, field operations, and public outreach through one trusted portal.',
    hero: 'Coordinate every campaign activity with clarity, speed, and public transparency.',
    heroSubtitle: 'Run strategy, volunteer deployment, and issue communication from a single verified portal.',
    whoFor: ['Campaign managers', 'Field directors', 'Political strategists'],
    capabilities: ['Central campaign dashboard', 'Task and content planning', 'Supporter communication workflows'],
    outcomes: ['Cut planning time by 40%', 'Align field teams in under 5 minutes', 'Reduce approval cycles 3x'],
    stories: [
      'A district campaign went live with one platform and cut meeting overhead by half.',
      'Field organizers used a shared task board to prevent role confusion and speed mobilization.',
      'Strategy leaders deployed issue messaging from a uniform portal, keeping outreach consistent and accountable.',
    ],
    benefits: ['Unify campaign operations across teams', 'Move faster with shared workflows', 'Keep messaging consistent publicly'],
    ctaLabel: 'Start campaign coordination',
    ctaMicrocopy: 'Choose the plan that supports team-wide campaign execution and outreach.',
    whyItMatters: ['Clear campaign ownership', 'Faster volunteer activation', 'Transparent progress tracking'],
    recommendedPlan: 'Growth',
  },
  'geo-targeting': {
    title: 'Geo Targeting',
    description: 'Pinpoint neighborhoods, booths, and swing areas with mapped voter intelligence.',
    hero: 'Focus campaign resources on the highest-impact local voter zones.',
    heroSubtitle: 'Use precinct heatmaps and voter geography to improve turnout and reduce wasted effort.',
    whoFor: ['Booth-level teams', 'Geo analysts', 'Field organizers'],
    capabilities: ['Mapped precinct heatmaps', 'Booth optimization tools', 'Geographic voter segmentation'],
    outcomes: ['Target top 20% precincts', 'Boost turnout by 12%+', 'Reduce wasted canvassing 35%'],
    stories: [
      'A local team identified three priority wards and redirected volunteers to the most responsive blocks.',
      'Regional analysts used mapped data to cut door-knocking time while improving voter contact reach.',
      'Campaign field staff reported tighter deployment and better turnout in swing neighborhoods.',
    ],
    benefits: ['Place resources where they matter most', 'Run smarter voter-targeting campaigns', 'See geography-backed outreach impact'],
    ctaLabel: 'View geo targeting',
    ctaMicrocopy: 'Choose the plan built for precinct-level outreach and field efficiency.',
    whyItMatters: ['Targeted field activity', 'Reduced wasted effort', 'Performance-driven geographies'],
    recommendedPlan: 'Growth',
  },
  'ai-content': {
    title: 'AI Content',
    description: 'Create campaign messages, social posts, and press copy with smart campaign templates.',
    hero: 'Produce consistent political content for voters, volunteers, and media faster than manual drafting.',
    heroSubtitle: 'Generate compliant campaign copy, press statements, and outreach messaging with AI assistance.',
    whoFor: ['Content managers', 'Media teams', 'Speech writers'],
    capabilities: ['Automated copy generation', 'Localized messaging templates', 'Press release creation'],
    outcomes: ['Publish messaging 3x faster', 'Keep campaign voice consistent', 'Cut drafting time by 60%'],
    stories: [
      'The media team turned around event copy in minutes and kept the campaign story aligned.',
      'Campaign writers used AI templates to create regional messages without rewriting from scratch.',
      'Volunteers received a consistent outreach script that matched the campaign’s core promises.',
    ],
    benefits: ['Save hours on content creation', 'Maintain clear campaign voice', 'Deliver messages across channels quickly'],
    ctaLabel: 'Create winning content',
    ctaMicrocopy: 'Pick the plan that gives you fast, consistent campaign copy and media assets.',
    whyItMatters: ['Never run out of campaign copy', 'Maintain consistent messaging', 'Reach supporters faster'],
    recommendedPlan: 'Pro',
  },
  'whatsapp-sms': {
    title: 'WhatsApp / SMS Publishing',
    description: 'Send targeted mobile messages and updates to voters, volunteers, and staff.',
    hero: 'Deliver campaign updates directly to supporters with compliant mobile messaging.',
    heroSubtitle: 'Use WhatsApp and SMS to reach people where they respond fastest and most often.',
    whoFor: ['Digital outreach teams', 'Volunteer coordinators', 'Field mobilizers'],
    capabilities: ['Segmented broadcasts', 'Two-way replies', 'Delivery and read analytics'],
    outcomes: ['Reach 20k supporters daily', 'Increase reply rates by 25%', 'Keep messages compliant and trackable'],
    stories: [
      'A volunteer coordinator launched reminders on WhatsApp and saw faster event RSVPs.',
      'Field staff used SMS alerts to keep local teams informed about last-minute schedule changes.',
      'The campaign tracked delivery analytics and improved engagement on mobile outreach.',
    ],
    benefits: ['Reach supporters instantly', 'Keep mobile outreach compliant', 'Track message performance clearly'],
    ctaLabel: 'Start mobile outreach',
    ctaMicrocopy: 'Choose the plan for targeted WhatsApp and SMS campaigns with reporting.',
    whyItMatters: ['Reach audiences instantly', 'Measure campaign response', 'Keep teams aligned'],
    recommendedPlan: 'Growth',
  },
  'election-day': {
    title: 'Election Day',
    description: 'Coordinate teams, monitor turnout, and manage election-day operations securely.',
    hero: 'Keep polling day operations smooth with real-time coordination and turnout monitoring.',
    heroSubtitle: 'Track volunteer check-ins, incidents, and turnout data across every booth and team.',
    whoFor: ['Election-day managers', 'Observers', 'Rapid response teams'],
    capabilities: ['Volunteer check-in', 'Incident reporting', 'Realtime turnout dashboards'],
    outcomes: ['Resolve issues in under 10 minutes', 'Track turnout across every booth', 'Send instant volunteer alerts'],
    stories: [
      'The election-day team reported faster issue resolution with a shared incident log.',
      'Observers updated turnout status in real time so leadership could adjust resources quickly.',
      'Volunteers received instant shifts and polling instructions on the day of voting.',
    ],
    benefits: ['Manage election-day shocks confidently', 'Keep volunteers informed', 'Monitor turnout continuously'],
    ctaLabel: 'Prepare election day',
    ctaMicrocopy: 'Pick the plan that supports live polling coordination and turnout tracking.',
    whyItMatters: ['Keep teams informed', 'Resolve problems fast', 'Protect campaign performance'],
    recommendedPlan: 'Pro',
  },
  'volunteer-network': {
    title: 'Volunteer Network',
    description: 'Recruit, manage, and activate volunteers across campaign regions.',
    hero: 'Build campaign momentum with organized volunteer signup, tasks, and engagement reporting.',
    heroSubtitle: 'Turn supporter interest into productive campaign action with clear roles and assignments.',
    whoFor: ['Volunteer leads', 'Field officers', 'Campaign coordinators'],
    capabilities: ['Volunteer directories', 'Task assignment tools', 'Engagement scorecards'],
    outcomes: ['Assign 100+ tasks in 15 minutes', 'Raise volunteer response 30%', 'Keep roles clearly owned'],
    stories: [
      'Volunteer leaders used the network platform to set up event shifts in minutes.',
      'Supporters received clear task instructions and followed through with fewer coordination gaps.',
      'The campaign tracked volunteer engagement and grew activation across regions.',
    ],
    benefits: ['Scale volunteer campaigns smoothly', 'Keep supporter activity visible', 'Drive dependable field action'],
    ctaLabel: 'Activate volunteer teams',
    ctaMicrocopy: 'Choose the plan that connects volunteers, tasks, and campaign events.',
    whyItMatters: ['Scale campaign help', 'Track volunteer impact', 'Keep supporters motivated'],
    recommendedPlan: 'Growth',
  },
  compliance: {
    title: 'Compliance',
    description: 'Support DPDP, anti-fraud, and campaign KYC requirements through secure workflows.',
    hero: 'Safeguard your campaign with consent tracking, KYC, and audit-ready verification.',
    heroSubtitle: 'Manage privacy, identity checks, and process controls with one built-in compliance suite.',
    whoFor: ['Compliance officers', 'Campaign counsel', 'Registration teams'],
    capabilities: ['Consent tracking', 'Document verification flows', 'Audit-ready reports'],
    outcomes: ['Maintain audit logs for every consent', 'Reduce verification delays 50%', 'Avoid compliance gaps with alerts'],
    stories: [
      'The compliance team kept audit records for every supporter consent and saved review time.',
      'KYC workflows moved applicants through approval faster without compromising verification standards.',
      'Campaign counsel used generated reports to keep the process defensible and transparent.',
    ],
    benefits: ['Protect campaigns from regulatory risk', 'Document consent clearly', 'Verify identity securely'],
    ctaLabel: 'Review compliance flows',
    ctaMicrocopy: 'Pick the plan that gives you built-in DPDP and KYC safeguards.',
    whyItMatters: ['Operate with confidence', 'Avoid compliance issues', 'Secure campaign trust'],
    recommendedPlan: 'Pro',
  },
  'press-media': {
    title: 'Press Media',
    description: 'Publish press kits, campaign news, and media assets for public audiences.',
    hero: 'Showcase your campaign with professional press releases, newsrooms, and media assets.',
    heroSubtitle: 'Keep journalists, supporters, and volunteers informed with consistent public story updates.',
    whoFor: ['Press secretaries', 'PR teams', 'Campaign spokespeople'],
    capabilities: ['Media galleries', 'Release publishing', 'Downloadable press assets'],
    outcomes: ['Publish releases in under 10 minutes', 'Increase media visibility 18%', 'Keep narratives consistent across channels'],
    stories: [
      'The team launched a press kit and made it easy for media to cover their campaign story.',
      'Campaign spokespeople shared event updates quickly with higher visibility across press channels.',
      'A newsroom page kept supporters and journalists aligned on the campaign message.',
    ],
    benefits: ['Publish professional media materials fast', 'Keep campaign news consistent', 'Reach journalists and supporters clearly'],
    ctaLabel: 'Launch media updates',
    ctaMicrocopy: 'Choose the plan that includes media publishing and press-ready assets.',
    whyItMatters: ['Shape the narrative', 'Reach journalists quickly', 'Maintain message control'],
    recommendedPlan: 'Growth',
  },
  analytics: {
    title: 'Analytics',
    description: 'Measure campaign performance with actionable reports and voter insights.',
    hero: 'Track outreach, turnout, and volunteer performance with a dashboard built for campaigns.',
    heroSubtitle: 'Turn raw engagement data into clear campaign decisions and faster follow-up actions.',
    whoFor: ['Data teams', 'Campaign analysts', 'Leadership'],
    capabilities: ['Performance dashboards', 'Voter behavior insights', 'Custom campaign reports'],
    outcomes: ['See campaign performance in one dashboard', 'Spot high-impact outreach instantly', 'Improve decisions with clear metrics'],
    stories: [
      'The analytics team used campaign reports to identify the strongest outreach channel quickly.',
      'Leadership saw real-time turnout trends and shifted resources to the best-performing areas.',
      'Data-driven decisions helped the campaign focus on the activities that moved the needle.',
    ],
    benefits: ['Make faster campaign decisions', 'Monitor outreach impact clearly', 'Track field and digital performance'],
    ctaLabel: 'Analyze campaign metrics',
    ctaMicrocopy: 'Choose the plan that makes campaign data easier to act on.',
    whyItMatters: ['Understand what works', 'Make faster decisions', 'Focus on high-impact actions'],
    recommendedPlan: 'Pro',
  },
};

const defaultService = {
  title: 'Service',
  description: 'Discover how NetaWin helps campaigns succeed across operations, outreach, and compliance.',
  hero: 'Deliver a polished public campaign experience with trusted workflows and modern UX.',
  heroSubtitle: 'Choose a campaign service that matches your outreach, operations, and compliance goals.',
  whoFor: ['Campaign teams', 'Media teams', 'Field organizers'],
  capabilities: ['Campaign planning', 'Voter engagement', 'Analytics and reporting'],
  outcomes: ['Faster onboarding', 'Improved coordination', 'Stronger field execution'],
  stories: [
    'A campaign team used NetaWin to create a secure, public candidate portal quickly.',
    'Organizers kept messaging consistent across volunteers, social media, and events.',
    'The platform helped teams stay aligned while launching campaign outreach fast.',
  ],
  benefits: ['Launch faster with guided campaign tools', 'Keep stakeholders aligned', 'Reduce setup friction across teams'],
  ctaLabel: 'Explore service plans',
  ctaMicrocopy: 'Find the plan that supports your campaign size and goals.',
  whyItMatters: ['Bring teams together', 'Create clear campaign journeys', 'Operate with transparency'],
  recommendedPlan: 'Growth',
};

export default function ServiceDetailPage() {
  const { serviceId } = useParams();
  const service = useMemo(() => (serviceId ? serviceDetails[serviceId] ?? defaultService : defaultService), [serviceId]);

  return (
    <PublicPage title={service.title} description={service.description} ctaLabel="Choose a plan" ctaTo="/pricing">
      <div className="space-y-10">
        <div className="mb-4">
          <span className="neta-badge">Featured</span>
          <p className="neta-slogan mt-4">{service.title} — Power your campaign with confident execution.</p>
        </div>
        <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-10 shadow-sm">
          <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Service detail</p>
              <h2 className="mt-4 text-3xl font-semibold text-surface-950">{service.hero}</h2>
              <p className="mt-5 text-base leading-8 text-surface-600">{service.description}</p>
              <p className="mt-5 text-sm leading-7 text-surface-600">{service.heroSubtitle}</p>
            </div>
            <div className="rounded-[1.75rem] bg-white p-8 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Recommended plan</p>
              <p className="mt-4 text-2xl font-semibold text-surface-950">{service.recommendedPlan}</p>
              <p className="mt-3 text-sm leading-7 text-surface-600">Perfect for campaigns that need this service plus workflow, compliance, and public outreach support.</p>
              <Link to="/pricing" className="mt-6 inline-flex items-center rounded-full bg-primary-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-700">
                View plans
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.3fr_0.9fr]">
          <div className="space-y-8 rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-primary-700">Measured outcomes</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {service.outcomes.map((outcome) => (
                  <div key={outcome} className="rounded-3xl border border-surface-200 bg-surface-50 p-5 text-sm text-surface-700 shadow-sm">
                    {outcome}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[1.75rem] bg-surface-50 p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-primary-700">Customer stories</p>
              <div className="mt-5 space-y-4 text-sm text-surface-600">
                {service.stories.map((story, index) => (
                  <div key={index} className="rounded-3xl bg-white p-5 shadow-sm">
                    {story}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-6 rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
            <div className="rounded-[1.75rem] bg-white p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-primary-700">What you gain</p>
              <ul className="mt-4 space-y-3 text-sm text-surface-600">
                {service.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-primary-600" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[1.75rem] bg-white p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-primary-700">Ready to launch?</p>
              <p className="mt-4 text-sm leading-7 text-surface-600">{service.ctaMicrocopy}</p>
              <Link to="/pricing" className="mt-6 inline-flex items-center rounded-full bg-primary-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-700">
                {service.ctaLabel}
              </Link>
            </div>
          </aside>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.3fr_0.9fr]">
          <div className="space-y-8 rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-[1.75rem] bg-surface-50 p-6">
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-primary-700">How it works</p>
                <ul className="mt-5 space-y-4 text-sm text-surface-600">
                  {service.capabilities.map((capability) => (
                    <li key={capability} className="flex items-start gap-3">
                      <span className="mt-1 h-2 w-2 rounded-full bg-primary-600" />
                      <span>{capability}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[1.75rem] bg-surface-50 p-6">
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-primary-700">Campaign outcomes</p>
                <ul className="mt-5 space-y-4 text-sm text-surface-600">
                  {service.outcomes.map((outcome) => (
                    <li key={outcome} className="flex items-start gap-3">
                      <span className="mt-1 h-2 w-2 rounded-full bg-primary-600" />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-surface-200 bg-primary-50 p-8">
              <h3 className="text-lg font-semibold text-surface-950">Why this matters</h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {service.whyItMatters.map((item) => (
                  <div key={item} className="rounded-3xl bg-white p-5 text-sm text-surface-700 shadow-sm">
                    <div className="flex items-center gap-2 text-primary-600">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{item}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-6 rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
            <div className="rounded-[1.75rem] bg-white p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-primary-700">Who should use it</p>
              <ul className="mt-4 space-y-3 text-sm text-surface-600">
                {service.whoFor.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-primary-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[1.75rem] bg-white p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-primary-700">Service layers</p>
              <ul className="mt-4 space-y-4 text-sm text-surface-600">
                <li className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                    <Layers className="h-4 w-4" />
                  </span>
                  <span>Integrated portal experience</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                    <TrendingUp className="h-4 w-4" />
                  </span>
                  <span>Actionable campaign insights</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <span>Compliance-ready workflows</span>
                </li>
              </ul>
            </div>
          </aside>
        </section>
      </div>
    </PublicPage>
  );
}
