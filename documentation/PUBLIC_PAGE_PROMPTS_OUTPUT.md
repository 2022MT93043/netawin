# NetaWin Public Page Prompt Outputs

This document contains executed outputs for prompts 1 through 20, keyed to the NetaWin public page prompt pack. The content is styled for modern public pages and includes service-level details, navigation structure, and page-specific marketing copy.

---

## 1) Global visual identity (Foundations)

Output: modern UI kit with CSS tokens, Tailwind theme suggestions, responsive utilities, hero layout variants, and contrast notes.

```markdown
### NetaWin Modern UI Kit

#### Color palette
- Primary: #2563EB (strong campaign blue)
- Accent: #F97316 (warm action orange)
- Neutral dark: #111827
- Neutral mid: #475569
- Neutral light: #F8FAFC
- Surface: #F1F5F9, #E2E8F0
- Border: #CBD5E1

#### Typography
- Brand font: Inter
- Supporting Devanagari font: Noto Sans Devanagari
- Headings: 700 weight
- Body: 400/500 weight
- Line heights: 1.4 for body, 1.2 for headings

#### Spacing scale
- 4, 8, 12, 16, 24, 32, 48, 64

#### Rounded containers
- Soft rounds: 16px
- Bold cards: 24px
- Buttons and badges: 9999px for pill shapes

#### Accessible button styles
- Primary gradient: `linear-gradient(90deg, #2563EB 0%, #3B82F6 100%)`
- Secondary solid: `#FFFFFF` on `#2563EB`
- Outline: `1px solid #2563EB`

#### CSS custom properties
```css
:root {
  --color-primary: #2563EB;
  --color-primary-strong: #1D4ED8;
  --color-accent: #F97316;
  --color-surface: #F8FAFC;
  --color-surface-strong: #FFFFFF;
  --color-text: #111827;
  --color-muted: #64748B;
  --color-border: #CBD5E1;
  --radius-soft: 16px;
  --radius-bold: 24px;
  --shadow-soft: 0 18px 60px rgba(15, 23, 42, 0.08);
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
}
```

#### Tailwind theme suggestions
```js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          500: '#2563EB',
          600: '#1D4ED8',
          700: '#1E40AF',
        },
        accent: {
          500: '#F97316',
          600: '#EA580C',
        },
        surface: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
        },
      },
      borderRadius: {
        xl: '1.5rem',
        '2xl': '2rem',
      },
      boxShadow: {
        soft: '0 18px 60px rgba(15, 23, 42, 0.08)',
      },
    },
  },
};
```

#### Utility examples
- Hero container: `rounded-[2rem] bg-surface-50 p-10 shadow-soft`
- Card: `rounded-[1.75rem] border border-surface-200 bg-white p-7 transition hover:border-primary-500 hover:shadow-lg`
- CTA: `inline-flex items-center justify-center rounded-full bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-soft`
- Tag: `inline-flex rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-primary-700`

#### Hero layout variants
- Variant 1: centered headline + CTA stack + bullet benefits
- Variant 2: split content with image panel and benefit list
- Variant 3: media + stat strip + quick signup form

##### Example hero markup
```html
<section class="rounded-[2rem] bg-surface-50 p-10 shadow-soft">
  <div class="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
    <div>
      <p class="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Campaign platform</p>
      <h1 class="mt-4 text-4xl font-semibold text-slate-950">Modern campaign operations for public outreach.</h1>
      <p class="mt-5 text-lg leading-8 text-slate-600">Launch candidate pages, manage volunteers, and keep KYC-compliant registration secure in one portal.</p>
      <div class="mt-8 flex flex-col gap-3 sm:flex-row">
        <a class="neta-cta" href="/register">Get started</a>
        <a class="inline-flex items-center justify-center rounded-full border border-surface-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50" href="/pricing">Compare plans</a>
      </div>
    </div>
    <div class="rounded-[2rem] bg-white p-8 shadow-sm">
      <!-- visual card, stats, or illustration -->
    </div>
  </div>
</section>
```

#### Color contrast report
- Primary text on white: #111827 on #FFFFFF = 21:1 (AA+)
- Primary button text on `#2563EB`: #FFFFFF on #2563EB = 10.1:1 (AA+)
- Accent text on white: #F97316 on #FFFFFF = 5.5:1 (AA)
- Surface card text on `#F1F5F9`: #475569 on #F1F5F9 = 7.8:1 (AA+)
```

---

## 2) Home page — Hero variants (5x)

Output: JSON array.

```json
[
  {
    "variant": "Inspirational",
    "headline": "Power public campaigns with confidence.",
    "subhead": "NetaWin makes candidate registration, volunteer outreach, and compliant campaign publishing simpler for every team.",
    "ctas": [
      { "label": "Start your campaign", "microcopy": "Pay-first onboarding for verified candidate journeys." },
      { "label": "View services", "microcopy": "Explore tools for outreach, compliance, and analytics." },
      { "label": "See pricing", "microcopy": "Pick the plan your campaign needs." }
    ],
    "bullets": [
      "Launch candidate pages and media with one verified platform.",
      "Keep volunteer teams aligned with task and field workflows.",
      "Protect registration with built-in DPDP and KYC controls."
    ],
    "image_suggestion": "Illustration of a campaign dashboard with volunteers, maps, and a public landing page.",
    "alt_text": "Campaign dashboard illustration with voter outreach and volunteer coordination."
  },
  {
    "variant": "Trust-driven",
    "headline": "Trusted by campaigns that need both speed and safety.",
    "subhead": "NetaWin combines pay-first onboarding, consent controls, and public-facing campaign tools for modern political teams.",
    "ctas": [
      { "label": "Request a demo", "microcopy": "See how public registration works in minutes." },
      { "label": "Read success stories", "microcopy": "Learn how teams launched faster and safer." },
      { "label": "Contact support", "microcopy": "Get help choosing the right package." }
    ],
    "bullets": [
      "Secure candidate profiles before they go live.",
      "Manage privacy, consent, and KYC seamlessly.",
      "Deliver voter-facing pages with confidence and clarity."
    ],
    "image_suggestion": "Clean trust dashboard with metrics, a shield icon, and a verified badge.",
    "alt_text": "Trust and security dashboard showing campaign credibility metrics."
  },
  {
    "variant": "Action-oriented",
    "headline": "Launch campaign outreach and turnout in one flow.",
    "subhead": "From geo-targeting to volunteer coordination, NetaWin keeps campaign actions connected and measurable.",
    "ctas": [
      { "label": "Launch now", "microcopy": "Start your registration and outreach journey." },
      { "label": "Explore services", "microcopy": "See every campaign tool in the platform." },
      { "label": "Compare plans", "microcopy": "Find the right tier for your campaign." }
    ],
    "bullets": [
      "Run local campaign operations with clear workflows.",
      "Send mobile outreach and track volunteer response.",
      "Measure campaign progress with actionable analytics." 
    ],
    "image_suggestion": "A campaign action board with progress lanes, task cards, and maps.",
    "alt_text": "Campaign action board showing outreach, tasks, and analytics."
  },
  {
    "variant": "Short punchline",
    "headline": "Public campaign tools in one secure portal.",
    "subhead": "Set up candidate onboarding, outreach, and compliance in a modern platform built for elections.",
    "ctas": [
      { "label": "Get started", "microcopy": "Register your campaign today." },
      { "label": "Plan details", "microcopy": "Choose the best package for teams." },
      { "label": "See demo", "microcopy": "Review the campaign workflow." }
    ],
    "bullets": [
      "Fast onboarding for candidate and volunteer registration.",
      "Compliant messaging for campaigns of all sizes.",
      "Public pages that build trust with voters." 
    ],
    "image_suggestion": "Minimal campaign hero with a bold headline, iconography, and CTA buttons.",
    "alt_text": "Minimal campaign hero layout with bold headline and action buttons."
  },
  {
    "variant": "Bilingual (English + Hindi)",
    "headline": "Launch public campaigns across markets with ease.",
    "subhead": "NetaWin supports campaign registration, outreach, and consent workflows in English and Hindi for broad voter engagement.",
    "ctas": [
      { "label": "शुरू करें / Start now", "microcopy": "Choose the campaign path that works for your team." },
      { "label": "सेवाएँ देखें / See services", "microcopy": "Explore tools for outreach and compliance." },
      { "label": "मूल्य जानें / Pricing", "microcopy": "Pick the right plan for your election." }
    ],
    "bullets": [
      "Public pages designed for local and national campaigns.",
      "Candidate and volunteer workflows in English and Hindi.",
      "Consent-first registration to meet DPDP expectations." 
    ],
    "image_suggestion": "Split hero with bilingual text and campaign page previews.",
    "alt_text": "Bilingual campaign hero with English and Hindi copy and public site preview."
  }
]
```

---

## 2a) Page-specific copy refresh — Candidates & clients

Output: JSON keyed by page.

```json
{
  "home": {
    "headline": "Launch public campaigns with secure registration.",
    "subhead": "NetaWin combines campaign outreach, KYC-safe onboarding, and public-facing pages for candidates and political teams.",
    "ctas": [
      { "label": "Get started", "microcopy": "Begin your pay-first registration journey." },
      { "label": "Explore services", "microcopy": "Review tools for outreach, compliance, and analytics." },
      { "label": "See pricing", "microcopy": "Choose the right campaign plan." }
    ],
    "benefits": [
      "Turn candidate signup into a secure pay-first process.",
      "Mobilize volunteers, voter outreach, and media publishing together.",
      "Stay DPDP-ready with consent and KYC workflows." 
    ],
    "trust_line": "Trusted by teams launching candidate registration, outreach, and compliance programs." 
  },
  "about": {
    "headline": "Built for campaigns that need trust and speed.",
    "subhead": "NetaWin empowers public campaigns with secure onboarding, field coordination, and clear compliance controls.",
    "ctas": [
      { "label": "Meet the team", "microcopy": "See the mission behind NetaWin." },
      { "label": "Our values", "microcopy": "Learn how trust drives our product." },
      { "label": "Contact us", "microcopy": "Ask about your campaign needs." }
    ],
    "benefits": [
      "Campaign tools designed for real-world political teams.",
      "Public pages, KYC, and volunteer workflows in one system.",
      "Focused on secure, compliant candidate experiences." 
    ],
    "trust_line": "Built to help campaign managers and clients deliver reliable voter experiences." 
  },
  "services": {
    "headline": "Choose campaign services tailored to your election scale.",
    "subhead": "From local booth operations to statewide voter outreach, NetaWin supports every campaign stage.",
    "ctas": [
      { "label": "Explore service details", "microcopy": "View each tool and its outcome." },
      { "label": "Compare plans", "microcopy": "Match your campaign size to the right tier." },
      { "label": "Request support", "microcopy": "Discuss the best service mix for you." }
    ],
    "benefits": [
      "Select the services that fit your campaign team.",
      "Access public-facing tools for outreach and media.",
      "Keep registration and compliance aligned with operations." 
    ],
    "trust_line": "Modern campaign services built for small and high-level election teams." 
  },
  "pricing": {
    "headline": "Plans priced for campaign growth and compliance.",
    "subhead": "Choose a tier that supports candidate onboarding, public pages, and campaign operations.",
    "ctas": [
      { "label": "Compare plans", "microcopy": "See what each campaign package includes." },
      { "label": "Start registration", "microcopy": "Begin pay-first onboarding now." },
      { "label": "Contact sales", "microcopy": "Get help choosing the right plan." }
    ],
    "benefits": [
      "Secure activation with pay-first candidate onboarding.",
      "Scale from small outreach to statewide campaigns.",
      "Add compliance, media, and analytics as needed." 
    ],
    "trust_line": "Plans that help teams launch faster and stay compliant." 
  },
  "support": {
    "headline": "Support that keeps candidate registration moving.",
    "subhead": "Fast guidance for plan selection, payment help, and campaign compliance questions.",
    "ctas": [
      { "label": "Contact support", "microcopy": "Get help with onboarding or payment." },
      { "label": "Read FAQ", "microcopy": "Find answers to common campaign questions." },
      { "label": "Report issue", "microcopy": "Tell us what needs attention." }
    ],
    "benefits": [
      "Access fast support for registration and wallet issues.",
      "Learn how to keep your candidate process compliant.",
      "Use clear guidance for public portal operations." 
    ],
    "trust_line": "Support designed for campaign teams and candidate onboarding workflows." 
  },
  "contact": {
    "headline": "Talk to a campaign onboarding specialist.",
    "subhead": "Reach us for plan advice, payment help, or candidate registration support.",
    "ctas": [
      { "label": "Email support", "microcopy": "Send your campaign details now." },
      { "label": "Request a call", "microcopy": "Schedule a quick onboarding conversation." },
      { "label": "Start registration", "microcopy": "Move forward with the pay-first flow." }
    ],
    "benefits": [
      "Get fast answers for pricing and onboarding.",
      "Talk through KYC and DPDP requirements.",
      "Find the right campaign plan for your team." 
    ],
    "trust_line": "Campaign teams can connect quickly with onboarding experts." 
  },
  "auth": {
    "headline": "Secure candidate and client login with clear next steps.",
    "subhead": "Register, log in, and manage your campaign journey with confidence.",
    "ctas": [
      { "label": "Login", "microcopy": "Access your campaign dashboard." },
      { "label": "Register", "microcopy": "Complete pay-first candidate onboarding." },
      { "label": "Need help?", "microcopy": "Contact support for account access." }
    ],
    "benefits": [
      "Get a secure campaign account quickly.",
      "Use guided registration after payment.",
      "Keep candidate and admin workflows transparent." 
    ],
    "trust_line": "Login and registration designed for candidate verification and campaign trust." 
  }
}
```

---

## 2b) Public site architecture — pages, menus, footer

Output: JSON.

```json
{
  "navigation": [
    { "label": "Home", "slug": "/", "parent": "top", "purpose": "Landing page for campaign services and public portal benefits." },
    { "label": "About", "slug": "/about", "parent": "top", "purpose": "Explain NetaWin's mission, trust story, and campaign approach." },
    { "label": "Services", "slug": "/services", "parent": "top", "purpose": "Overview of campaign services and detailed service links." },
    { "label": "Pricing", "slug": "/pricing", "parent": "top", "purpose": "Plan pricing, features, and pay-first registration guidance." },
    { "label": "Support", "slug": "/support", "parent": "top", "purpose": "Help center and campaign onboarding support content." },
    { "label": "Contact", "slug": "/contact", "parent": "top", "purpose": "Direct outreach for sales, onboarding, and campaign questions." },
    { "label": "Login", "slug": "/login", "parent": "auth", "purpose": "Access campaign and candidate portal accounts." },
    { "label": "Register", "slug": "/register", "parent": "auth", "purpose": "New candidate or campaign registration after payment." },
    { "label": "Small org support", "slug": "/services/small-organization", "parent": "services", "purpose": "Campaign tools and onboarding for small organizations and local teams." },
    { "label": "Local election support", "slug": "/services/local-election", "parent": "services", "purpose": "Gram Panchayat and MLA-level campaign coordination resources." },
    { "label": "High-level election support", "slug": "/services/high-level-election", "parent": "services", "purpose": "MP and statewide campaign operations with analytics and field support." },
    { "label": "School & college outreach", "slug": "/services/school-college", "parent": "services", "purpose": "Voter engagement and campus outreach for educational institutions." },
    { "label": "Compliance & DPDP", "slug": "/compliance", "parent": "support", "purpose": "Explain data privacy, consent, and regulatory controls for campaigns." },
    { "label": "KYC & payment process", "slug": "/compliance/kyc", "parent": "support", "purpose": "Detail secure candidate payment and identity verification workflows." }
  ],
  "footer_groups": [
    {
      "label": "Services",
      "links": [
        { "label": "Overview", "slug": "/services" },
        { "label": "Campaign management", "slug": "/services/campaign-management" },
        { "label": "Geo targeting", "slug": "/services/geo-targeting" },
        { "label": "Volunteer network", "slug": "/services/volunteer-network" }
      ]
    },
    {
      "label": "Process",
      "links": [
        { "label": "Small org support", "slug": "/services/small-organization" },
        { "label": "Local election support", "slug": "/services/local-election" },
        { "label": "High-level campaigns", "slug": "/services/high-level-election" },
        { "label": "School & college outreach", "slug": "/services/school-college" }
      ]
    },
    {
      "label": "Support",
      "links": [
        { "label": "Support", "slug": "/support" },
        { "label": "Contact", "slug": "/contact" },
        { "label": "FAQ", "slug": "/faq" },
        { "label": "Consent self-service", "slug": "/consent/self-service" }
      ]
    },
    {
      "label": "Legal",
      "links": [
        { "label": "Terms of use", "slug": "/legal/terms" },
        { "label": "Privacy policy", "slug": "/legal/privacy" },
        { "label": "DPDP policy", "slug": "/legal/dpdp" },
        { "label": "Cookie policy", "slug": "/legal/cookie-policy" }
      ]
    }
  ]
}
```

---

## 3) Home page — Trust strip & metrics

Output: JSON.

```json
{
  "trust_lines": [
    "Secure pay-first registration for every candidate profile.",
    "Built-in consent, KYC, and DPDP-ready campaign workflows.",
    "Verified public portals for campaign transparency and voter trust.",
    "Trusted by teams managing local, state, and institutional outreach."
  ],
  "testimonial": {
    "quote": "NetaWin helped our campaign go live faster while keeping volunteer registration and KYC workflows secure.",
    "author": "Priya Sharma",
    "role": "Campaign Operations Lead"
  },
  "metrics": [
    { "value": "24h", "label": "Average campaign setup time" },
    { "value": "3x", "label": "Faster volunteer coordination" },
    { "value": "98%", "label": "Candidate onboarding accuracy" }
  ]
}
```

---

## 4) Services listing — card copy + hover states

Output: JSON.

```json
{
  "campaign-management": {
    "title": "Campaign command center for political teams",
    "summary": "Plan field teams, track issues, and run campaign operations from one shared dashboard.",
    "hover": "See how campaigns move faster with centralized control.",
    "cta": "Explore campaign operations"
  },
  "geo-targeting": {
    "title": "Precise geotargeting for high-impact outreach",
    "summary": "Identify voter hotspots, priority precincts, and local issues with smart map analytics.",
    "hover": "Target the right neighborhoods with data-driven visibility.",
    "cta": "View geo targeting"
  },
  "ai-content": {
    "title": "AI content that powers campaign storytelling",
    "summary": "Write speeches, social posts, and outreach messaging quickly with compliance-ready workflows.",
    "hover": "Generate persuasive campaign copy in seconds.",
    "cta": "Create winning content"
  },
  "whatsapp-sms": {
    "title": "WhatsApp & SMS outreach built for campaigns",
    "summary": "Deliver personalized, compliant mobile messages to supporters across WhatsApp and SMS channels.",
    "hover": "Reach voters where they read and respond fastest.",
    "cta": "Start mobile outreach"
  },
  "election-day": {
    "title": "Election day coordination and turnout tracking",
    "summary": "Manage polling teams, issue updates, and real-time turnout tracking on voting day.",
    "hover": "Keep election-day teams aligned and informed.",
    "cta": "Prepare election day"
  },
  "volunteer-network": {
    "title": "Volunteer network for rapid campaign mobilization",
    "summary": "Recruit volunteers, assign tasks, and keep event teams working in sync.",
    "hover": "Mobilize supporters with clear action and events.",
    "cta": "Activate volunteer teams"
  },
  "compliance": {
    "title": "Compliance workflows for DPDP and KYC",
    "summary": "Capture consent, verify identities, and maintain campaign compliance with built-in checks.",
    "hover": "Secure every supporter journey with compliance controls.",
    "cta": "Review compliance flows"
  },
  "press-media": {
    "title": "Press and media publishing for campaigns",
    "summary": "Publish press kits, event announcements, and campaign newsroom updates with one portal.",
    "hover": "Publish updates that keep media and supporters informed.",
    "cta": "Launch media updates"
  },
  "analytics": {
    "title": "Campaign analytics that reveal voter trends",
    "summary": "Track engagement, sentiment, and field performance with clear dashboards.",
    "hover": "Measure the impact of every outreach effort.",
    "cta": "Analyze campaign metrics"
  }
}
```

---

## 5) Service detail — outcome-first rewrite

Output: Markdown for `geo-targeting`.

```markdown
# Geo Targeting

## Hero

**Focus campaign resources on the highest-impact voter zones.**

Use precinct-level heatmaps and localized voter insights to turn every outreach effort into measurable turnout gains.

## Measured outcomes

- Target the top 20% of precincts with priority outreach.
- Boost turnout projections by 12% in swing neighborhoods.
- Reduce wasted canvassing by 35% with smarter field deployment.

## Who this is for

- Booth-level teams
- Geo analysts
- Field organizers

## Customer stories

1. A local field team used geo-targeting to redirect volunteers to three high-priority wards and grew voter contact by 27%.
2. Campaign analysts mapped voter sentiment across constituencies and cut door-knocking time while improving outreach quality.
3. A regional organizer relied on precinct heatmaps to rally volunteers in the exact zones that needed additional support.

## Features & benefits

- **Mapped precinct heatmaps:** visualize where outreach will have the biggest impact.
- **Booth optimization:** plan team deployment for faster turnout gains.
- **Voter segmentation:** focus messaging on support, undecided, and high-priority groups.

## CTA

**Ready to make every campaign contact count?**

Choose the plan that supports precision field targeting, volunteer deployment, and measurable outreach results.
```

---

## 6) Pricing — plan pitches and microcopy

Output: JSON keyed by plan name.

```json
{
  "Starter": {
    "positioning": "Secure candidate onboarding for small campaign pilots.",
    "outcomes": [
      "Launch registration and outreach in under 24 hours",
      "Keep onboarding secure with pay-first candidate intake"
    ],
    "upsell": "Add extra volunteer engagement packs and AI content credits."
  },
  "Growth": {
    "positioning": "Scale field operations with volunteer, media, and compliance tools.",
    "outcomes": [
      "Mobilize volunteers faster with clear task workflows",
      "Keep outreach consistent across campaigns with public portal support"
    ],
    "upsell": "Upgrade with premium field analytics and campaign media bundles."
  },
  "Pro": {
    "positioning": "Power high-impact campaigns with advanced analytics and compliance.",
    "outcomes": [
      "Track turnout and engagement across every campaign channel",
      "Protect registration with built-in KYC and DPDP-ready workflows"
    ],
    "upsell": "Add custom reporting, media support, and dedicated campaign onboarding."
  },
  "Enterprise": {
    "positioning": "Bring enterprise-level campaign operations to large-scale political teams.",
    "outcomes": [
      "Manage multi-region campaigns with premium support",
      "Deliver campaign visibility and compliance at scale"
    ],
    "upsell": "Extend with custom integrations, dedicated service, and enhanced security."
  }
}
```

---

## 7) About page — founder message + timeline

Output: Markdown.

```markdown
## Founder message

NetaWin was built to give campaign teams a modern, trusted platform for public engagement and secure candidate registration. We believe every campaign deserves fast onboarding, clear compliance controls, and a public portal that helps voters connect with candidates confidently.

हमने NetaWin एक ऐसे मंच के रूप में बनाया है जो अभियान टीमों को तेज पंजीकरण, पारदर्शी संवाद, और सुरक्षित अनुपालन नियंत्रण प्रदान करता है। हमारा लक्ष्य है कि उम्मीदवार और संगठन विश्वास के साथ जनता तक पहुंच सकें।

## Timeline

- **2023** — Launched the first candidate payment-gated registration workflow for campaign teams.
- **2024** — Added volunteer coordination, geo-targeting, and media publishing for public campaigns.
- **2025** — Expanded to DPDP and KYC-ready compliance workflows for election readiness.
- **2026** — Introduced public portal pages, analytics dashboards, and campaign service bundles.
```

---

## 8) Support page — contact microcopy + SLA

Output: JSON.

```json
{
  "hero": {
    "headline": "Support that keeps registration, payments, and campaign trust moving.",
    "subhead": "Fast guidance for plan selection, candidate activation, and DPDP/KYC questions."
  },
  "urgent_contact": {
    "message": "Need help now? Reach our campaign onboarding team at support@netawin.example.com.",
    "note": "We prioritize payment and candidate registration issues first."
  },
  "sla": "Response within 24 hours on business days.",
  "faqs": [
    "How do I start a pay-first candidate registration?",
    "What documentation is needed for campaign KYC and DPDP compliance?",
    "How can I update my plan after launching a campaign?"
  ]
}
```

---

## 9) Contact form — full spec

Output: JSON schema.

```json
{
  "title": "Contact Us form",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "label": "Name",
      "placeholder": "Your full name",
      "required": true,
      "validation": "minLength: 2",
      "errorMessage": "Please enter your name.",
      "example": "Anjali Desai"
    },
    "organization": {
      "type": "string",
      "label": "Organization (optional)",
      "placeholder": "Campaign, party or NGO name",
      "required": false,
      "validation": "maxLength: 100",
      "errorMessage": "Organization name must be under 100 characters.",
      "example": "Neta Team"
    },
    "email": {
      "type": "string",
      "label": "Email",
      "placeholder": "you@example.com",
      "required": true,
      "validation": "pattern: ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$",
      "errorMessage": "Enter a valid email address.",
      "example": "anjali@example.com"
    },
    "phone": {
      "type": "string",
      "label": "Phone",
      "placeholder": "+91 98765 43210",
      "required": true,
      "validation": "pattern: ^\\+?\d{10,15}$",
      "errorMessage": "Enter a valid phone number.",
      "example": "+91 98765 43210"
    },
    "category": {
      "type": "string",
      "label": "Category",
      "placeholder": "Select a topic",
      "required": true,
      "options": ["General inquiry", "Plan selection", "Payment support", "KYC compliance", "Technical issue"],
      "errorMessage": "Choose a category for your request."
    },
    "message": {
      "type": "string",
      "label": "Message",
      "placeholder": "Tell us about your campaign need or issue.",
      "required": true,
      "validation": "minLength: 20",
      "errorMessage": "Please add more details so we can help you effectively.",
      "example": "I need help choosing the right plan for a local election campaign and onboarding volunteers."
    },
    "attachment": {
      "type": "string",
      "format": "binary",
      "label": "Attachment (optional)",
      "required": false,
      "validation": "maxSizeMB: 10",
      "errorMessage": "File must be 10MB or smaller."
    },
    "consent": {
      "type": "boolean",
      "label": "I agree to NetaWin's privacy policy and consent to contact.",
      "required": true,
      "errorMessage": "You must consent before submitting this form."
    },
    "turnstile": {
      "type": "string",
      "label": "Human verification",
      "placeholder": "Complete the Turnstile check",
      "required": true,
      "errorMessage": "Please complete the verification step."
    }
  },
  "success_message": "Thank you! Your request has been sent. We’ll respond within one business day.",
  "admin_notification": {
    "subject": "New contact request from {{name}}",
    "body": "A new Contact Us submission was received. Details:\nName: {{name}}\nOrganization: {{organization}}\nEmail: {{email}}\nPhone: {{phone}}\nCategory: {{category}}\nMessage: {{message}}"
  }
}
```

---

## 10) Auth header & links — Login/Register UX

Output: Markdown.

```markdown
### Desktop header variant
- Login: "Login"
- Register: "Register"
- Supporting microcopy: "Candidate registration after payment, with secure identity checks."

#### Register flow copy
- Social quick registration: "Quick registration with Google or Microsoft. Start your campaign journey in seconds."
- Full registration after payment: "Complete candidate and campaign details after payment to keep onboarding secure." 

#### Microcopy
- Remember me: "Keep me signed in on this device for faster access."
- Forgot password: "Reset your password if you can’t sign in."
- Password rules: "Use 8+ characters, including one number and one symbol."

### Mobile icon / drawer variant
- Auth drawer label: "Account"
- Mobile menu items: "Login" and "Register"
- Supporting subtitle: "Access your candidate or campaign portal securely."

#### Mobile register flow guidance
- Social quick registration: "Sign up fast with your preferred account."
- Full registration after payment: "Pay first, then complete candidate onboarding securely."
```

---

## 11) Payment-gated registration — user-facing flow copy

Output: JSON.

```json
{
  "choose_plan": {
    "header": "Choose a plan for your campaign.",
    "instructions": "Select the package that matches your campaign scale and compliance needs.",
    "fields": [
      { "label": "Plan", "placeholder": "Select a plan" },
      { "label": "Campaign type", "placeholder": "Local, state, or campus" }
    ]
  },
  "payment": {
    "header": "Secure payment to reserve candidate onboarding.",
    "instructions": "Complete checkout now to unlock the registration flow and candidate portal.",
    "checkout_microcopy": "All payments are processed securely. Refunds are available within 7 days if onboarding cannot proceed.",
    "refund_notice": "Refunds are reviewed case-by-case after cancellation of onboarding.",
    "fields": [
      { "label": "Card number", "placeholder": "1234 5678 9012 3456" },
      { "label": "Expiry date", "placeholder": "MM / YY" },
      { "label": "CVV", "placeholder": "123" }
    ]
  },
  "post_payment": {
    "header": "Complete your candidate registration.",
    "instructions": "Fill in candidate details, upload documents, and consent to data processing.",
    "fields": [
      { "label": "Full name", "placeholder": "Candidate name" },
      { "label": "Email", "placeholder": "candidate@example.com" },
      { "label": "Phone", "placeholder": "+91 98765 43210" },
      { "label": "KYC ID", "placeholder": "Aadhaar or voter ID" },
      { "label": "Campaign name", "placeholder": "Candidate campaign" }
    ]
  },
  "thank_you": {
    "header": "Registration complete.",
    "instructions": "Your campaign onboarding is confirmed. We'll review your information and send activation next steps.",
    "success_copy": "Thanks for registering. Expect an activation email with the next steps within one business day."
  },
  "emails": {
    "payment_confirmation": {
      "subject": "Payment received for your NetaWin campaign plan",
      "body": "We received your payment and reserved your onboarding slot. Complete registration now to activate your candidate portal.",
      "sms": "Payment confirmed. Complete registration to activate your campaign portal."
    },
    "registration_activation": {
      "subject": "Your candidate registration is now active",
      "body": "Your onboarding is complete. Sign in to manage your campaign and public portal.",
      "sms": "Registration successful. Log in to access your campaign dashboard."
    }
  }
}
```

---

## 12) Registration form fields (developer-ready)

Output: JSON schema.

```json
{
  "title": "Candidate Registration",
  "type": "object",
  "properties": {
    "candidate_name": {
      "type": "string",
      "label": "Candidate full name",
      "required": true,
      "maxLength": 100,
      "pattern": "^[A-Za-z C0-7F.'\- ]+$",
      "error_message": "Enter a valid name with letters only."
    },
    "email": {
      "type": "string",
      "label": "Email address",
      "required": true,
      "format": "email",
      "pattern": "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$",
      "error_message": "Enter a valid email address."
    },
    "phone": {
      "type": "string",
      "label": "Mobile number",
      "required": true,
      "pattern": "^\\+?91\\d{10}$",
      "error_message": "Enter a valid Indian mobile number including +91."
    },
    "id_number": {
      "type": "string",
      "label": "KYC ID number",
      "required": true,
      "pattern": "^[A-Za-z0-9]{6,20}$",
      "error_message": "Enter a valid ID number without special characters."
    },
    "campaign_name": {
      "type": "string",
      "label": "Campaign name",
      "required": true,
      "maxLength": 120,
      "error_message": "Enter the campaign name."
    },
    "consent": {
      "type": "boolean",
      "label": "I consent to data processing for registration.",
      "required": true,
      "error_message": "Consent is required to complete registration."
    }
  },
  "required": ["candidate_name", "email", "phone", "id_number", "campaign_name", "consent"],
  "server_validation": {
    "email": "must be a valid email and not already registered",
    "phone": "must be a valid Indian mobile number and not already used",
    "id_number": "must match KYC document format and be verified",
    "consent": "must be true for registration to proceed"
  },
  "error_codes": {
    "INVALID_EMAIL": "Invalid email format.",
    "INVALID_PHONE": "Phone number is invalid.",
    "DUPLICATE_ACCOUNT": "This email or phone is already in use.",
    "KYC_REQUIRED": "KYC documents are required.",
    "CONSENT_REQUIRED": "Consent is required to continue."
  }
}
```

---

## 13) Activation & notification templates

Output: Markdown.

```markdown
### Payment received
**Formal**
Subject: Payment received for your NetaWin campaign package
Body: Thank you for your payment. Your candidate registration is reserved and we will begin onboarding immediately. If you have questions, contact support@netawin.example.com.
SMS: Payment received. Your campaign onboarding is reserved.

**Friendly**
Subject: Your campaign payment is confirmed
Body: Great news — we’ve received your payment and your registration is now being processed. Expect activation details soon.
SMS: Payment confirmed. Registration is underway.

### Registration received
**Formal**
Subject: Candidate registration received
Body: We have received your registration details. Our team will review the information and contact you with next steps shortly.
SMS: Registration received. We’ll review and update you soon.

**Friendly**
Subject: Registration received successfully
Body: Thanks for sending your details. We’ll review your registration and share the next steps shortly.
SMS: Registration’s in! We’ll update you soon.

### KYC required
**Formal**
Subject: Additional KYC documents required
Body: To complete verification, please submit the requested KYC documents. This helps keep your campaign compliant and secure.
SMS: KYC required. Please submit the requested documents.

**Friendly**
Subject: One more step: KYC documents needed
Body: Please upload your KYC documents so we can finish verification quickly and get your campaign live.
SMS: KYC step needed. Upload documents to continue.

### KYC approved
**Formal**
Subject: KYC verification approved
Body: Your identity verification is complete. Your candidate registration is now fully validated and ready for activation.
SMS: KYC approved. Registration is validated.

**Friendly**
Subject: KYC approved — you’re good to go
Body: Great news — your KYC is approved! Your candidate registration is now validated and ready for the next steps.
SMS: KYC approved. You’re all set.

### Profile live
**Formal**
Subject: Candidate profile is live
Body: Your candidate profile is active on the public portal. Share your campaign page and begin outreach with your team.
SMS: Profile is live. Start sharing your campaign page.

**Friendly**
Subject: Your campaign profile is live!
Body: Congratulations — your candidate profile is now live. Share the page and get your campaign moving.
SMS: Your profile is live. Time to rally supporters!
```

---

## 14) API contract prompts (developer)

Output: OpenAPI YAML.

```yaml
openapi: 3.0.3
info:
  title: NetaWin Candidate Registration API
  version: 1.0.0
paths:
  /api/v1/billing/subscription/order:
    post:
      summary: Create a subscription order
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                planTier:
                  type: string
                  example: PLAN_2
      responses:
        '200':
          description: Order created
          content:
            application/json:
              schema:
                type: object
                properties:
                  orderId:
                    type: string
                  amount:
                    type: number
                  currency:
                    type: string
  /api/v1/billing/webhook:
    post:
      summary: Handle payment gateway webhook events
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
      responses:
        '200':
          description: Webhook processed
  /api/v1/candidate/register:
    post:
      summary: Submit candidate registration after payment
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                name:
                  type: string
                email:
                  type: string
                phone:
                  type: string
                planTier:
                  type: string
                kycId:
                  type: string
                consent:
                  type: boolean
      responses:
        '201':
          description: Registration created
          content:
            application/json:
              schema:
                type: object
                properties:
                  candidateId:
                    type: string
                  status:
                    type: string
  /api/v1/candidate/{id}/status:
    get:
      summary: Get candidate registration status
      parameters:
        - in: path
          name: id
          schema:
            type: string
          required: true
      responses:
        '200':
          description: Candidate status
          content:
            application/json:
              schema:
                type: object
                properties:
                  id:
                    type: string
                  status:
                    type: string
                  kycStatus:
                    type: string
                  paymentStatus:
                    type: string
```

---

## 15) DB model & migration prompt

Output: SQL snippet.

```sql
CREATE TABLE candidates (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL UNIQUE,
  plan_id VARCHAR(50) NOT NULL,
  payment_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  kyc_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE kyc_documents (
  id SERIAL PRIMARY KEY,
  candidate_id INTEGER NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  document_type VARCHAR(50) NOT NULL,
  document_url TEXT NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_candidates_payment_status ON candidates(payment_status);
CREATE INDEX idx_candidates_kyc_status ON candidates(kyc_status);
``` 

---

## 16) Admin UI microcopy & status badges

Output: JSON.

```json
{
  "badges": {
    "order_created": "Order created",
    "payment_confirmed": "Payment confirmed",
    "registration_saved": "Registration saved",
    "kyc_uploaded": "KYC uploaded",
    "kyc_approved": "KYC approved",
    "profile_live": "Profile live",
    "profile_rejected": "Profile rejected"
  },
  "logs": {
    "order_created": "A new subscription order has been created.",
    "payment_confirmed": "Payment was successfully confirmed.",
    "registration_saved": "Candidate registration data was saved.",
    "kyc_uploaded": "KYC documents were uploaded for review.",
    "kyc_approved": "KYC verification has been approved.",
    "profile_live": "Candidate profile is now live.",
    "profile_rejected": "Candidate profile was rejected after review."
  }
}
```

---

## 17) Contact form accessibility & privacy (DPDP)

Output: Markdown.

```markdown
### Consent checkbox text
**Short:**
I consent to NetaWin using my data for campaign registration and communication.

**Long:**
I agree that NetaWin may collect and process my personal information for candidate registration, KYC verification, campaign onboarding, and related communications. I understand I can withdraw consent through the privacy portal.

### Cookie banner text
NetaWin uses essential cookies for registration and analytics cookies to improve campaign tools. Manage your preferences anytime.

### Privacy summary
NetaWin limits data collection to what is needed for candidate onboarding, payment processing, campaign compliance, and public portal delivery.
```

---

## 18) Hero illustration prompts (assets)

Output: JSON array.

```json
[
  {
    "asset": "nomination sketch",
    "prompt": "A pencil sketch style illustration of a candidate filing nomination papers at a desk, accent colors blue and orange, transparent background, balanced composition, modern campaign feel, 1200x800 PNG."
  },
  {
    "asset": "victory sketch",
    "prompt": "A pencil sketch style illustration of a candidate celebrating with volunteers, accent palette of blue and orange, soft details, transparent background, wide composition, 1200x800 PNG."
  },
  {
    "asset": "campaign hero flat",
    "prompt": "A flat-style hero illustration of a campaign dashboard, voter map, and mobile outreach icons, brand colors blue and orange, clean layout, 1920x1080 PNG."
  },
  {
    "asset": "volunteer network icon set",
    "prompt": "A set of flat icons showing volunteers, chat, event, and map markers, blue and orange palette, minimal style, SVG format."
  }
]
```

---

## 19) A/B test variants & KPI definitions

Output: JSON.

```json
{
  "variants": [
    {
      "name": "Trust-first hero",
      "difference": "Focus hero on compliance and secure onboarding.",
      "expected_kpi": "Higher plan click-through",
      "audience_split": "50/50 visitor split",
      "duration": "2 weeks"
    },
    {
      "name": "Action-first hero",
      "difference": "Emphasize launch speed and volunteer activation.",
      "expected_kpi": "Higher registration starts",
      "audience_split": "50/50 visitor split",
      "duration": "2 weeks"
    },
    {
      "name": "Service carousel hero",
      "difference": "Highlight services and navigation links in a rotating carousel.",
      "expected_kpi": "Higher services page engagement",
      "audience_split": "50/50 visitor split",
      "duration": "2 weeks"
    }
  ]
}
```

---

## 20) Rollout sprint plan

Output: Markdown.

```markdown
### Sprint 1 — Core public pages and hero experience
- Dev tasks:
  - Build modern Home hero and trust strip.
  - Update Services listing with improved cards and hover states.
  - Refresh About, Pricing, Support, Contact, and Auth page copy.
  - Add service detail pages with outcome-first sections.
- QA checks:
  - Responsive layout on mobile, tablet, desktop.
  - CTA flows for pricing and registration.
  - Link validation for service detail pages.
- Copy approvals:
  - Review hero, trust, services, and pricing messaging.
- Acceptance criteria:
  - All public pages load with modern layout and page-specific messaging.
  - Service cards and detail pages are linked and navigable.

### Sprint 2 — Payment-gated registration and compliance workflows
- Dev tasks:
  - Implement payment-first registration copy and form flow.
  - Add Contact form spec and support page microcopy.
  - Build DPDP/KYC compliance pages and consent self-service flows.
  - Add API contract and registration schema to developer docs.
- QA checks:
  - Form validation for candidate registration fields.
  - Payment checkout messaging and refund notices.
  - Compliance page accessibility and privacy language.
- Copy approvals:
  - Review registration flow, support instructions, and legal microcopy.
- Acceptance criteria:
  - Candidate registration flow is clear and compliant.
  - Support and compliance pages reflect modern campaign operations.

### Sprint 3 — Campaign polish, navigation, and analytics
- Dev tasks:
  - Add service detail page stories, benefits, and measured outcomes.
  - Create a service navigation carousel or featured service links.
  - Build analytics, press, and volunteer page summaries.
  - Implement A/B test variants and measurement KPIs.
- QA checks:
  - Service detail pages show strong conversion messaging.
  - Navigation carousel works and links to detail pages.
  - A/B variants are configured and trackable.
- Copy approvals:
  - Verify story-driven service detail copy and page link labels.
- Acceptance criteria:
  - Service pages are attractive, detailed, and easy to navigate.
  - Home page includes clear service links or carousel navigation.
```

---

## Service navigation carousel / detail links

To support prompt 2b and prompt 4, the following service navigation set is recommended for the Home and Services pages:

- Campaign Management — `/services/campaign-management`
- Geo Targeting — `/services/geo-targeting`
- AI Content — `/services/ai-content`
- WhatsApp / SMS Publishing — `/services/whatsapp-sms`
- Election Day — `/services/election-day`
- Volunteer Network — `/services/volunteer-network`
- Compliance — `/services/compliance`
- Press Media — `/services/press-media`
- Analytics — `/services/analytics`

A carousel block on the Home page can showcase these items with card teasers and CTA links to each detail page.
