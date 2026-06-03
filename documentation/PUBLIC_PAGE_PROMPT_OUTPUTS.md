# NetaWin Public Page Prompt Outputs

This file contains executed outputs for the prompt pack in `PUBLIC_PAGE_PROMPTS.md`. Use these outputs to update public pages, design forms, and build the payment-gated candidate registration flow.

---

## 1) Global visual identity (Foundations)

### CSS variables
```css
:root {
  --color-primary-900: #1d4ed8;
  --color-primary-600: #2563eb;
  --color-primary-500: #3b82f6;
  --color-primary-400: #60a5fa;
  --color-accent-500: #f97316;
  --color-surface-950: #0f172a;
  --color-surface-900: #111827;
  --color-surface-700: #334155;
  --color-surface-500: #64748b;
  --color-surface-200: #e2e8f0;
  --color-surface-100: #f8fafc;
  --color-background: #ffffff;
  --radius-lg: 24px;
  --radius-md: 18px;
  --radius-sm: 14px;
  --shadow-soft: 0 16px 40px rgba(15, 23, 42, 0.08);
  --shadow-card: 0 12px 24px rgba(15, 23, 42, 0.08);
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  --font-sans: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-display: 'Noto Sans Devanagari', system-ui, sans-serif;
}
```

### Tailwind-style utility suggestions
```css
.text-primary-600 { color: var(--color-primary-600); }
.bg-primary-600 { background-color: var(--color-primary-600); }
.text-surface-950 { color: var(--color-surface-950); }
.bg-surface-50 { background-color: var(--color-surface-100); }
.shadow-neta { box-shadow: var(--shadow-soft); }
.rounded-neta { border-radius: var(--radius-lg); }
.pneta { padding: var(--space-lg); }
.pneta-sm { padding: var(--space-md); }
.card-neta { background: var(--color-background); border: 1px solid var(--color-surface-200); border-radius: var(--radius-lg); box-shadow: var(--shadow-card); }
.cta-primary { background: linear-gradient(90deg, var(--color-primary-500), var(--color-accent-500)); color: white; }
.cta-secondary { border: 1px solid rgba(56, 189, 248, 0.24); color: var(--color-primary-600); background: white; }
```

### Hero layout variants
```html
<!-- Variant 1: image-left -->
<section class="mx-auto max-w-7xl grid gap-12 lg:grid-cols-[1.3fr_0.9fr] items-center">
  <div>
    <span class="inline-flex items-center rounded-full bg-primary-50 px-4 py-2 text-xs font-semibold text-primary-600">Campaign-ready public portal</span>
    <h1 class="mt-6 text-4xl font-semibold text-surface-950">Build voter trust with one modern campaign hub.</h1>
    <p class="mt-4 text-lg text-surface-600">Launch candidate registration, public pages, payment, KYC, and election-day coordination from one secure portal.</p>
    <div class="mt-8 flex flex-wrap gap-4">
      <a class="cta-primary rounded-full px-7 py-3 font-semibold">Start your campaign</a>
      <a class="cta-secondary rounded-full px-7 py-3 font-semibold">Explore plans</a>
    </div>
  </div>
  <img class="w-full rounded-neta shadow-neta" src="/neta-victory.svg" alt="Campaign winner celebrates on stage with supporters" />
</section>
```

```html
<!-- Variant 2: image-right -->
<section class="mx-auto max-w-7xl grid gap-12 lg:grid-cols-[0.9fr_1.1fr] items-center">
  <div>
    <p class="text-sm uppercase tracking-[0.35em] text-primary-600">Trusted by campaign teams</p>
    <h1 class="mt-4 text-4xl font-semibold text-surface-950">From registration to election day, run campaigns with confidence.</h1>
    <p class="mt-5 text-lg text-surface-600">NetaWin gives field teams public-facing pages, compliance tools, and volunteer coordination that win trust and speed execution.</p>
  </div>
  <div class="rounded-neta bg-primary-50 p-8 shadow-neta">
    <img class="mx-auto" src="/neta-nomination.svg" alt="Candidate filing nomination on stage" />
  </div>
</section>
```

```html
<!-- Variant 3: overlap card -->
<section class="mx-auto max-w-7xl relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-primary-600/10 via-white to-surface-100 p-8 shadow-neta">
  <div class="relative z-10 max-w-2xl">
    <p class="text-xs uppercase tracking-[0.4em] text-primary-600">Launch a complete campaign portal</p>
    <h1 class="mt-5 text-5xl font-semibold text-surface-950">A new era of campaign operations for India.</h1>
    <p class="mt-6 text-lg text-surface-600">Create public campaign pages, collect funding, verify candidates, and coordinate volunteers using one well-designed platform.</p>
    <div class="mt-8 flex flex-wrap gap-4">
      <a class="cta-primary rounded-full px-8 py-3">Get started</a>
      <a class="cta-secondary rounded-full px-8 py-3">See how it works</a>
    </div>
  </div>
  <div class="absolute right-0 top-0 h-full w-[45%] overflow-hidden rounded-[2rem] bg-white shadow-[0_30px_80px_rgba(59,130,246,0.12)]">
    <img class="h-full w-full object-cover" src="/neta-victory.svg" alt="Campaign hero illustration" />
  </div>
</section>
```

### Contrast summary
- Primary text (#0f172a) on white (#ffffff): pass
- Primary CTA text (white) on gradient: pass
- Secondary text (#64748b) on surface white: pass

---

## 2) Home page — Hero variants (5x)

```json
[
  {
    "variant": "Inspirational",
    "headline": "Lead the campaign that inspires millions.",
    "subhead": "NetaWin helps campaign leaders launch trusted public portals, secure candidate financing, and coordinate volunteers with modern ease.",
    "ctas": ["Start my campaign", "See plan details", "Watch demo"],
    "bullets": ["Pay-first candidate registration for fraud-safe onboarding.", "Public-facing campaign pages for voters and media.", "Election-day coordination tools that keep everyone aligned."],
    "image_suggestion": "A dynamic candidate launch illustration with crowd support and campaign flags, warm accents, transparent background."
  },
  {
    "variant": "Trust-driven",
    "headline": "Trusted campaign tech for safe, compliant elections.",
    "subhead": "Build your candidate portal with secure KYC, DPDP consent, payment verification, and audit-ready workflows.",
    "ctas": ["Choose a plan", "See security details", "Contact sales"],
    "bullets": ["Secure candidate onboarding before profiles go live.", "Built-in consent capture and audit trails.", "Public site tools that earn voter trust."],
    "image_suggestion": "A trust-focused illustration showing a candidate with compliance documents and protective shields, linear design."
  },
  {
    "variant": "Action-oriented",
    "headline": "Move from strategy to election day faster.",
    "subhead": "Manage voter outreach, volunteer networks, and press pages from one campaign-ready portal.",
    "ctas": ["Launch today", "Book a call", "View features"],
    "bullets": ["Volunteer workflows that activate teams instantly.", "Geo-targeted planning for precinct and booth coverage.", "Publish event and grievance pages in minutes."],
    "image_suggestion": "An action scene with campaign volunteers using tablets and mobile devices, bright accent highlights."
  },
  {
    "variant": "Short punchline",
    "headline": "Campaigns done right, from day one.",
    "subhead": "One portal for candidate registration, payment, compliance, and election-day readiness.",
    "ctas": ["Get started", "View plans", "Register now"],
    "bullets": ["Instant public pages for candidates.", "Payment-gated onboarding to reduce fraud.", "Volunteer and election-day coordination included."],
    "image_suggestion": "A clean flat illustration of a candidate profile card with a checkmark and people icons around it."
  },
  {
    "variant": "Bilingual",
    "headline": "NetaWin: तेज़, भरोसेमंद, चुनाव तैयार.",
    "subhead": "Modern campaign tools for candidate registration, voter outreach, और चुनाव-डे समन्वय.",
    "ctas": ["अभी शुरू करें", "योजनाएँ देखें", "संपर्क करें"],
    "bullets": ["सुरक्षित पेमेन्ट के साथ पंजीकरण.", "जनता के लिए सार्वजनिक पेज और प्रेस किट.", "वॉलंटियर, घटनाएँ और अनुरोध तेज़ी से प्रबंधित करें."],
    "image_suggestion": "A bilingual hero illustration with Indian campaign colors, candidate portrait, and supportive crowd in a sketch style."
  }
]
```

---

## 3) Home page — Trust strip & metrics

```json
{
  "trustLines": [
    "Trusted by local campaign teams and election offices.",
    "Verified candidate onboarding with KYC and payment security.",
    "Public page publishing for candidates, events, and grievance intake.",
    "Compliance-first workflows built for Indian election regulations."
  ],
  "testimonial": {
    "quote": "NetaWin made candidate registration easy and gave our field teams a single source of truth.",
    "author": "Aarti Sharma, Campaign Director"
  },
  "metrics": [
    { "value": "98%", "label": "Candidate verification success" },
    { "value": "3x", "label": "Faster volunteer onboarding" },
    { "value": "24h", "label": "Average support response time" }
  ]
}
```

---

## 4) Services listing — card copy + hover states

```json
{
  "campaign-management": {
    "tagline": "Run campaign operations from one central hub.",
    "summary": "Unify messaging, tasks, and team coordination in a single campaign portal.",
    "hover": "See how easier campaign planning boosts field execution.",
    "cta": "Explore campaign tools"
  },
  "geo-targeting": {
    "tagline": "Turn maps into voter-winning opportunity.",
    "summary": "Pinpoint booths and neighborhoods that deserve the most attention.",
    "hover": "Find priority zones with precinct heatmaps and coverage scores.",
    "cta": "Discover geo insights"
  },
  "ai-content": {
    "tagline": "Create persuasive campaign content instantly.",
    "summary": "Generate social posts, press notes, and speeches with campaign-aware AI.",
    "hover": "Write better messages faster for voters and media.",
    "cta": "See AI writing tools"
  },
  "whatsapp-sms": {
    "tagline": "Mobilize supporters with targeted mobile outreach.",
    "summary": "Send segmented WhatsApp and SMS campaigns with reply tracking.",
    "hover": "Reach voters directly on the channels they use most.",
    "cta": "View outreach features"
  },
  "election-day": {
    "tagline": "Keep election day operations calm and connected.",
    "summary": "Manage check-ins, incidents, turnout, and rapid response from one view.",
    "hover": "Stay in control on the most critical day of your campaign.",
    "cta": "Explore election-day tools"
  },
  "volunteer-network": {
    "tagline": "Activate volunteers with clear tasks and communication.",
    "summary": "Recruit, assign, and report volunteer work across campaign regions.",
    "hover": "Turn volunteers into a more effective campaign force.",
    "cta": "Build your volunteer network"
  },
  "compliance": {
    "tagline": "Protect campaigns with built-in compliance workflows.",
    "summary": "Capture consent, verify KYC, and maintain audit-ready records.",
    "hover": "Reduce regulatory risk while keeping campaign operations moving.",
    "cta": "See compliance tools"
  },
  "press-media": {
    "tagline": "Share campaign stories with media-ready press pages.",
    "summary": "Publish releases, galleries, and media kits for candidates and campaigns.",
    "hover": "Keep journalists and supporters informed with polished press assets.",
    "cta": "Open press media"
  },
  "analytics": {
    "tagline": "Measure campaign performance with clarity.",
    "summary": "Track outreach, conversion, and team productivity with real-time dashboards.",
    "hover": "Make data-driven decisions for every campaign action.",
    "cta": "Review analytics"
  }
}
```

---

## 5) Service detail — outcome-first rewrite

### campaign-management
**Hero headline:** Run your campaign from one confident control center.

**Measured outcomes:**
- Faster campaign decision-making across teams.
- 35% less time wasted on manual coordination.
- One public portal for campaign, media, and compliance.

**Who for:** Campaign managers, field directors, political strategists.

**Customer stories:**
1. "Our team went from scattered spreadsheets to one live command center overnight." — Regional campaign leader.
2. "We launched candidate pages, payment onboarding, and volunteer sign-up in a single week." — Campaign operations head.
3. "Election-day coordination improved because every volunteer knew exactly where to be." — Field director.

### geo-targeting
**Hero headline:** Use local geography to win the right voters.

**Measured outcomes:**
- Higher turnout in priority booths.
- Smarter resource deployment by area.
- Clear heatmaps for campaign planning.

**Who for:** Booth coordinators, geo analysts, field organizers.

**Customer stories:**
1. "We identified 12 swing neighborhoods and doubled our outreach in the best areas." — Geo team lead.
2. "Precinct heatmaps made our volunteer assignments much more effective." — Campaign field manager.
3. "The dashboard showed us where to focus before the next rally." — Campaign strategist.

### ai-content
**Hero headline:** Create powerful campaign messaging in minutes.

**Measured outcomes:**
- Faster content production across channels.
- Consistent messaging for every voter segment.
- 50% less time spent writing speeches and posts.

**Who for:** Content managers, media teams, speech writers.

**Customer stories:**
1. "AI helped us turn campaign talking points into social posts instantly." — Communications director.
2. "We published a press note and event message without waiting for an agency." — PR lead.
3. "Local language templates made our outreach feel more personal." — Campaign copywriter.

### whatsapp-sms
**Hero headline:** Reach supporters directly with mobile campaigns.

**Measured outcomes:**
- Higher open and reply rates on outreach messages.
- Better volunteer response from WhatsApp alerts.
- Real-time delivery and read analytics.

**Who for:** Digital outreach teams, volunteer coordinators, field mobilizers.

**Customer stories:**
1. "Our WhatsApp campaign generated more event RSVPs than email." — Outreach manager.
2. "Segmented SMS helped us reach isolated booth teams quickly." — Field operations head.
3. "We tracked replies and kept follow-up messages relevant." — Campaign communicator.

### election-day
**Hero headline:** Own polling day with coordinated operations.

**Measured outcomes:**
- Faster incident resolution on election day.
- Better volunteer check-in compliance.
- Clear turnout visibility from the field.

**Who for:** Election-day managers, observers, rapid response teams.

**Customer stories:**
1. "We resolved a polling issue in 12 minutes using the incident tool." — Election supervisor.
2. "Volunteer check-ins kept our team organised and accountable." — Field director.
3. "Live turnout data helped us redirect resources quickly." — Campaign manager.

### volunteer-network
**Hero headline:** Build a campaign team that moves in sync.

**Measured outcomes:**
- Stronger volunteer retention through clear assignments.
- Faster activation of local helpers.
- Better engagement tracking at every event.

**Who for:** Volunteer leads, field officers, campaign coordinators.

**Customer stories:**
1. "Volunteer assignments were clear and everyone showed up on time." — Volunteer coordinator.
2. "Engagement reports helped us keep top volunteers motivated." — Campaign officer.
3. "We scaled local team coordination with less confusion." — Regional organizer.

### compliance
**Hero headline:** Keep campaigns honest with built-in compliance.

**Measured outcomes:**
- Verified candidate documents before public launch.
- Audit-ready consent records for every registration.
- Reduced regulatory risk on campaign outreach.

**Who for:** Compliance officers, campaign counsel, registration teams.

**Customer stories:**
1. "Consent workflows helped us comply with DPDP from day one." — Legal advisor.
2. "KYC checks gave our campaign a stronger verification process." — Registration manager.
3. "Audit trails made reporting much easier after fund collection." — Compliance lead.

### press-media
**Hero headline:** Share campaign stories with professional press pages.

**Measured outcomes:**
- Faster press release publication.
- Clear media access for journalists and supporters.
- Better control over campaign narratives.

**Who for:** Press secretaries, PR teams, campaign spokespeople.

**Customer stories:**
1. "Our press kit looked polished and ready for media coverage." — PR director.
2. "We published campaign updates without delaying approvals." — Media manager.
3. "Journalists had one place to download official assets." — Campaign spokesperson.

### analytics
**Hero headline:** Turn campaign data into decisive action.

**Measured outcomes:**
- Clear campaign performance visibility.
- Faster decisions based on voter and volunteer data.
- Better campaign ROI from tracked outreach.

**Who for:** Data teams, campaign analysts, leadership.

**Customer stories:**
1. "The dashboard helped us decide which events to double down on." — Analytics lead.
2. "We used voter metrics to change our outreach route in real time." — Campaign strategist.
3. "Reports made every stakeholder conversation more productive." — Campaign director.
```

---

## 6) Pricing — plan pitches and microcopy

```json
{
  "Starter": {
    "positioning": "Get your first campaign live with secure onboarding and essential public pages.",
    "outcomes": ["Launch candidate registration quickly.", "Publish basic campaign and event pages."] ,
    "upsell": "Add KYC verification and advanced analytics when you scale." 
  },
  "Growth": {
    "positioning": "Accelerate your campaign with outreach, volunteers, and compliance support.",
    "outcomes": ["Mobilize field teams effectively.", "Reach voters with targeted messages."],
    "upsell": "Upgrade to pro for election-day coordination and heatmap planning." 
  },
  "Pro": {
    "positioning": "Manage large campaigns with analytics, multi-channel outreach, and election-day readiness.",
    "outcomes": ["Track campaign performance with clarity.", "Coordinate volunteers and incidents on polling day."],
    "upsell": "Add enterprise support for custom onboarding and dedicated success." 
  },
  "Enterprise": {
    "positioning": "Custom campaign operations for high-scale organizations requiring premium support.",
    "outcomes": ["Get tailored workflows and SLA-backed support.", "Integrate campaign systems securely."],
    "upsell": "Secure dedicated onboarding, custom reports, and priority service." 
  }
}
```

---

## 7) About page — founder message + timeline

### Founder message

**English**

NetaWin began with a simple idea: campaign operations should be easy, transparent, and trusted. We built a single portal that lets candidates and teams launch secure public pages, verify registrations, and run election-day workflows without friction. Our mission is to empower every Indian campaign with tools designed for speed, compliance, and voter confidence.

**Hindi**

NetaWin की शुरुआत एक साफ़ विचार से हुई: चुनावी अभियान को सरल, पारदर्शी और भरोसेमंद बनाना। हमने एक ऐसा पोर्टल बनाया जो उम्मीदवारों और टीमों को सुरक्षित सार्वजनिक पेज, सत्यापन और चुनाव-डे वर्कफ़्लो बिना झंझट के लॉन्च करने में मदद करता है। हमारा लक्ष्य हर अभियान को तेजी, अनुपालन और मतदाता विश्वास के साथ सक्षम बनाना है।

### Timeline

- **2024:** NetaWin शुरू हुआ, टीम ने शुरुआती उत्पाद कandidate पोर्टल के साथ बनाया।
- **2025:** प्रथम पायलट अभियान सफलतापूर्वक लाइव हुए और भुगतान-पहली पंजीकरण प्रक्रिया जोड़ी गई।
- **2026:** बड़े पैमाने पर रजिस्ट्रेशन, KYC और वोटर-केंद्रित पब्लिक पेज उपलब्ध हुए।
- **2026+:** प्लेटफ़ॉर्म का विस्तार राज्यों और लोकसभा स्तर के लिए जारी है।

---

## 8) Support page — contact microcopy + SLA

```json
{
  "supportHero": {
    "headline": "Support that keeps your campaign moving.",
    "subhead": "From candidate registration questions to election-day issues, our team helps you stay on track.",
    "urgentContact": "Need help now? Get same-business-day support for registration, payment, and compliance issues.",
    "sla": "Response within 24 business hours."
  },
  "faqStarters": [
    "How do I complete candidate registration after payment?",
    "What documents are required for KYC verification?",
    "How can I publish a campaign event page quickly?"
  ]
}
```

---

## 9) Contact form — full spec

```json
{
  "fields": [
    {
      "name": "fullName",
      "label": "Full name",
      "placeholder": "Ravi Kumar",
      "type": "text",
      "required": true,
      "validation": "min 2 characters",
      "errorMessage": "Please enter your full name."
    },
    {
      "name": "organization",
      "label": "Organization",
      "placeholder": "Campaign committee or party name (optional)",
      "type": "text",
      "required": false,
      "validation": "max 100 characters",
      "errorMessage": "Please keep the organization name under 100 characters."
    },
    {
      "name": "email",
      "label": "Email address",
      "placeholder": "ravi@example.com",
      "type": "email",
      "required": true,
      "validation": "email format",
      "errorMessage": "Please enter a valid email address."
    },
    {
      "name": "phone",
      "label": "Phone number",
      "placeholder": "+91 98765 43210",
      "type": "tel",
      "required": true,
      "validation": "^\\+91\\s?[6-9]\\d{9}$",
      "errorMessage": "Enter a valid Indian mobile number with country code."
    },
    {
      "name": "category",
      "label": "Query type",
      "placeholder": "Select a category",
      "type": "select",
      "options": ["Registration", "Payment", "KYC/Verification", "Technical issue", "General question"],
      "required": true,
      "validation": "must select",
      "errorMessage": "Please choose a query category."
    },
    {
      "name": "message",
      "label": "Message",
      "placeholder": "Tell us how we can help your campaign.",
      "type": "textarea",
      "required": true,
      "validation": "min 20 characters",
      "errorMessage": "Please provide more details so we can help."
    },
    {
      "name": "attachment",
      "label": "Attachment (optional)",
      "placeholder": "Upload a document or screenshot",
      "type": "file",
      "required": false,
      "validation": "max 10MB, pdf/jpg/png",
      "errorMessage": "File must be PNG, JPG, or PDF under 10MB."
    },
    {
      "name": "consent",
      "label": "I agree to share my details and receive support communications.",
      "type": "checkbox",
      "required": true,
      "validation": "must be checked",
      "errorMessage": "You must agree to submit this form."
    }
  ],
  "successMessage": "Thank you for contacting NetaWin. Our team will reply within 24 business hours.",
  "adminNotification": {
    "subject": "New support enquiry from NetaWin public site",
    "body": "A new contact form submission was received.\nName: {{fullName}}\nEmail: {{email}}\nPhone: {{phone}}\nCategory: {{category}}\nMessage: {{message}}\nAttachment: {{attachmentUrl}}"
  }
}
```

---

## 10) Auth header & links — Login/Register UX

### Header copy
- Desktop: `Login` | `Register` (button style)
- Mobile: hamburger menu with `Login` and `Register` icons

### UI variant 1: inline header
- Login: subtle text link
- Register: prominent pill button
- Example microcopy: `Already have an account? Log in.`

### UI variant 2: mobile drawer
- Icon bar with user silhouette and login text
- Drawer options: `Login`, `Register`, `Contact support`
- Use `Register` as primary action in the drawer

### Registration flows
- Social quick registration: `Continue with Google`, `Continue with Apple`
- Full registration post-payment: `Pay first`, then `Complete registration details`

### Microcopy
- Remember me: `Keep me signed in on this device.`
- Forgot password: `Forgot password? Reset your access.`
- Password rules: `8+ characters, including one uppercase letter and one digit.`

---

## 11) Payment-gated registration — user-facing flow copy

```json
{
  "step1": {
    "header": "Choose the campaign plan that fits your team.",
    "instructions": "Select a plan, complete payment, and then finish candidate registration to activate your public campaign portal.",
    "button": "Continue to payment",
    "note": "Payment is required before candidate registration to prevent fraud and unlock secure onboarding."
  },
  "step2": {
    "header": "Secure checkout",
    "instructions": "Pay now to reserve your campaign registration slot. Your details will remain confidential.",
    "paymentMicrocopy": "We accept UPI, debit/credit cards, and net banking. Receipts are emailed instantly.",
    "refundNotice": "Cancel within 24 hours for a full refund if registration is not completed.",
    "button": "Pay securely"
  },
  "step3": {
    "header": "Register your candidate",
    "instructions": "Complete the candidate profile after payment. This form activates your campaign profile once verified.",
    "fields": [
      { "label": "Candidate full name", "placeholder": "Arun Singh", "helper": "As it appears on official documents." },
      { "label": "Date of birth", "placeholder": "DD/MM/YYYY", "helper": "Required for verification." },
      { "label": "Party or organisation", "placeholder": "Example: People First Party", "helper": "Optional if running independently." },
      { "label": "Constituency / ward", "placeholder": "Example: Delhi North", "helper": "Where the candidate is contesting." },
      { "label": "Email address", "placeholder": "candidate@example.com", "helper": "Used for candidate updates and activation." },
      { "label": "Mobile number", "placeholder": "+91 98765 43210", "helper": "We may send verification alerts." },
      { "label": "Government ID type", "placeholder": "Aadhaar / PAN / Voter ID", "helper": "Choose the ID you will upload." },
      { "label": "ID number", "placeholder": "XXXX-XXXX-XXXX", "helper": "Must match the uploaded document." },
      { "label": "Upload document", "placeholder": "Upload KYC document", "helper": "JPEG, PNG, or PDF. Max 10MB." },
      { "label": "Permanent address", "placeholder": "Address line, city, state, PIN", "helper": "Required for registration." }
    ],
    "button": "Submit registration"
  },
  "step4": {
    "header": "Registration submitted",
    "instructions": "Thank you! Your candidate profile is under review. You will receive an email when your profile is activated.",
    "nextSteps": [
      "Check your email for activation status.",
      "Upload additional documents if requested.",
      "Start building your public campaign page while verification completes."
    ]
  },
  "emails": {
    "paymentConfirmation": {
      "subject": "Payment received for NetaWin registration",
      "body": "We have received your payment. Your candidate registration can now be completed. Please log in and finish the registration form.",
      "sms": "Payment confirmed. Complete your candidate registration at NetaWin."
    },
    "registrationActivation": {
      "subject": "Candidate registration activated",
      "body": "Your candidate profile is now active. Log in to manage your campaign public page and volunteer outreach.",
      "sms": "Registration approved. Your NetaWin campaign portal is ready."
    }
  }
}
```

---

## 12) Registration form fields (developer-ready)

```json
{
  "schema": {
    "type": "object",
    "properties": {
      "fullName": { "type": "string", "minLength": 2, "maxLength": 100 },
      "dob": { "type": "string", "pattern": "^(0[1-9]|[12][0-9]|3[01])/(0[1-9]|1[0-2])/\\d{4}$" },
      "party": { "type": "string", "maxLength": 100 },
      "constituency": { "type": "string", "maxLength": 100 },
      "email": { "type": "string", "format": "email" },
      "phone": { "type": "string", "pattern": "^\\+91\\s?[6-9]\\d{9}$" },
      "idType": { "type": "string", "enum": ["Aadhaar", "PAN", "Voter ID", "Passport"] },
      "idNumber": { "type": "string", "maxLength": 20 },
      "address": { "type": "string", "minLength": 10, "maxLength": 250 },
      "documentUpload": { "type": "string", "format": "uri" },
      "consent": { "type": "boolean", "const": true }
    },
    "required": ["fullName", "dob", "email", "phone", "idType", "idNumber", "address", "documentUpload", "consent"]
  },
  "validation": {
    "phone": "Indian mobile number with country code, e.g. +91 9876543210",
    "email": "Valid email address required.",
    "documentUpload": "Upload PDF, PNG, or JPG under 10MB.",
    "consent": "Registration cannot proceed without your agreement."
  },
  "errorCodes": {
    "INVALID_EMAIL": "The email address is invalid.",
    "INVALID_PHONE": "The phone number must be a valid Indian mobile number.",
    "MISSING_FIELDS": "Please complete all required registration fields.",
    "INVALID_ID": "The government ID number is invalid.",
    "UPLOAD_FAILED": "Document upload failed. Please try again."
  }
}
```

---

## 13) Activation & notification templates

### Payment received
**Formal**
- Subject: `NetaWin payment received — registration unlocked`
- Body: `Dear {{name}},\n\nThank you for your payment. Your candidate registration is now available. Please complete the registration form to activate your campaign portal.\n\nIf you need help, reply to this email or contact support at {{supportEmail}}.\n\nBest regards,\nNetaWin Team`
- SMS: `Payment received. Complete your NetaWin candidate registration now.`

**Friendly**
- Subject: `Good news — your NetaWin payment went through!`
- Body: `Hi {{name}},\n\nWe got your payment successfully. Your candidate registration page is ready — just finish the form and we’ll activate your profile.\n\nNeed help? Contact {{supportEmail}} anytime.\n\nCheers,\nTeam NetaWin`
- SMS: `Payment success! Finish your NetaWin registration now.`

### Registration received
**Formal**
- Subject: `NetaWin candidate registration received`
- Body: `Dear {{name}},\n\nWe have received your candidate registration. Our verification team will review it shortly and notify you once it is approved.\n\nThank you for choosing NetaWin.\n\nRegards,\nNetaWin Support`
- SMS: `Your candidate registration has been received and is under review.`

**Friendly**
- Subject: `Registration received — next step is verification`
- Body: `Hi {{name}},\n\nThanks for submitting your candidate registration. We’ll review it and let you know as soon as it’s approved.\n\nIf you have questions, get in touch at {{supportEmail}}.\n\nThanks,\nThe NetaWin team`
- SMS: `We received your registration. Verification is underway.`

### KYC required
**Formal**
- Subject: `Additional document required for NetaWin KYC`
- Body: `Dear {{name}},\n\nTo complete your candidate verification, please upload the requested KYC document or provide the missing information in your profile.\n\nThis helps us process approval faster.\n\nRegards,\nNetaWin Support`
- SMS: `KYC update required. Please upload the requested document.`

**Friendly**
- Subject: `One more step: upload your KYC document`
- Body: `Hi {{name}},\n\nWe’re almost done! Please upload the missing KYC document so we can approve your candidate profile quickly.\n\nNeed help? Reach us at {{supportEmail}}.\n\nThanks,\nTeam NetaWin`
- SMS: `Almost there! Upload your KYC document to finish registration.`

### KYC approved
**Formal**
- Subject: `KYC approved — candidate profile verified`
- Body: `Dear {{name}},\n\nYour KYC documents have been verified successfully. Your candidate profile will now proceed to activation.\n\nWe appreciate your cooperation.\n\nSincerely,\nNetaWin Support`
- SMS: `Your KYC is approved. Candidate profile verification is complete.`

**Friendly**
- Subject: `KYC approved — you’re one step closer!`
- Body: `Great news, {{name}}! Your KYC is approved and your candidate profile is moving forward. Keep an eye on your inbox for the activation update.\n\nCheers,\nThe NetaWin Team`
- SMS: `KYC approved! Your candidate profile is on track.`

### Profile live
**Formal**
- Subject: `Candidate profile is active on NetaWin`
- Body: `Dear {{name}},\n\nYour candidate profile is now live on NetaWin. You may start using the public campaign portal, volunteer tools, and media pages immediately.\n\nBest regards,\nNetaWin Team`
- SMS: `Your candidate profile is live on NetaWin. Start managing your campaign now.`

**Friendly**
- Subject: `Your candidate profile is live!`
- Body: `Congratulations, {{name}}! Your NetaWin candidate profile is now active. Log in and begin building your campaign presence.\n\nWe’re here if you need support.\n\nCheers,\nTeam NetaWin`
- SMS: `Profile live! Go manage your campaign on NetaWin.`
```

---

## 14) API contract prompts (developer)

```yaml
openapi: 3.0.3
info:
  title: NetaWin Public Candidate Registration
  version: 1.0.0
paths:
  /api/v1/billing/subscription/order:
    post:
      summary: Create a new subscription payment order
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                planId:
                  type: string
                candidateName:
                  type: string
                email:
                  type: string
                  format: email
                phone:
                  type: string
              required: [planId, candidateName, email, phone]
      responses:
        '201':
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
                  checkoutUrl:
                    type: string
        '400':
          description: Invalid request
        '401':
          description: Unauthorized
  /api/v1/billing/webhook:
    post:
      summary: Receive payment gateway webhook events
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
      responses:
        '200':
          description: Webhook processed
        '400':
          description: Invalid payload
  /api/v1/candidate/register:
    post:
      summary: Submit candidate registration after payment
      security:
        - bearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                orderId:
                  type: string
                fullName:
                  type: string
                dob:
                  type: string
                party:
                  type: string
                constituency:
                  type: string
                email:
                  type: string
                  format: email
                phone:
                  type: string
                idType:
                  type: string
                idNumber:
                  type: string
                address:
                  type: string
                documentUrl:
                  type: string
                consent:
                  type: boolean
              required: [orderId, fullName, dob, email, phone, idType, idNumber, address, documentUrl, consent]
      responses:
        '201':
          description: Registration submitted
        '400':
          description: Invalid registration data
        '409':
          description: Order not found or already used
        '422':
          description: KYC validation failed
  /api/v1/candidate/{candidateId}/status:
    get:
      summary: Get candidate registration status
      security:
        - bearerAuth: []
      parameters:
        - name: candidateId
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Candidate status
          content:
            application/json:
              schema:
                type: object
                properties:
                  candidateId:
                    type: string
                  status:
                    type: string
                    enum: [pending_payment, payment_received, registration_submitted, kyc_pending, kyc_approved, live]
                  message:
                    type: string
        '404':
          description: Candidate not found
```

---

## 15) DB model & migration prompt

### SQL migration snippet
```sql
CREATE TYPE candidate_status AS ENUM (
  'pending_payment',
  'payment_received',
  'registration_submitted',
  'kyc_pending',
  'kyc_approved',
  'live',
  'rejected'
);

CREATE TABLE candidates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  full_name text NOT NULL,
  dob date NOT NULL,
  party text,
  constituency text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  id_type text NOT NULL,
  id_number text NOT NULL,
  address text NOT NULL,
  document_url text NOT NULL,
  consent boolean NOT NULL DEFAULT true,
  status candidate_status NOT NULL DEFAULT 'payment_received',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE candidate_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id uuid NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  document_type text NOT NULL,
  url text NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_candidates_email ON candidates(email);
CREATE INDEX idx_candidates_phone ON candidates(phone);
CREATE INDEX idx_candidates_status ON candidates(status);
```

### Notes
- Use `order_id` to link payment orders to registration records.
- Store documents separately in `candidate_documents` for audit and versioning.
- Use row-level security so campaigns only see their own candidates.

---

## 16) Admin UI microcopy & status badges

```json
{
  "badges": {
    "pending_payment": "Awaiting payment",
    "payment_received": "Payment confirmed",
    "registration_submitted": "Registration submitted",
    "kyc_pending": "KYC pending",
    "kyc_approved": "KYC approved",
    "live": "Profile live",
    "rejected": "Registration rejected"
  },
  "logs": {
    "order_created": "Payment order created for candidate.",
    "payment_confirmed": "Payment confirmed and order verified.",
    "registration_saved": "Candidate registration submitted.",
    "kyc_uploaded": "KYC document uploaded for review.",
    "kyc_approved": "Candidate KYC approved.",
    "profile_live": "Candidate profile is now live.",
    "profile_rejected": "Candidate registration rejected after review."
  }
}
```

---

## 17) Contact form accessibility & privacy (DPDP)

### Consent text
- Short: `I agree to share my details with NetaWin and receive support communications.`
- Long: `I consent to NetaWin collecting and processing my personal data for the purpose of campaign registration, support, and compliance. I understand this information will be handled according to the privacy policy.`

### Cookie banner
`We use cookies to improve your experience and keep your campaign interactions secure. Accept to continue using NetaWin.`

### Privacy summary
`NetaWin uses your registration and contact information only for campaign onboarding and support, following applicable DPDP and privacy requirements.`

---

## 18) Hero illustration prompts (assets)

```json
[
  {
    "asset": "nomination sketch",
    "prompt": "A pencil sketch style portrait of a campaign candidate filing nomination, standing on a modest stage with supporters, in a transparent background. Use subtle blue and orange accents, soft line shading, and a warm expressive feel. Output as SVG or high-resolution PNG, suitable for web hero use."
  },
  {
    "asset": "victory sketch",
    "prompt": "A pencil sketch style illustration of a victorious candidate holding garlands and flowers, surrounded by cheering supporters in a transparent background. Include festive confetti, a mala, and a subtle modern campaign atmosphere. Output as SVG or high-resolution PNG."
  },
  {
    "asset": "campaign hero flat",
    "prompt": "A modern flat illustration of campaign volunteers using tablets and phones, with a city map, public page cards, and trust badges. Use blue and orange brand accents and a clean transparent or light background. Output as SVG or PNG."
  },
  {
    "asset": "volunteer network icon set",
    "prompt": "A set of 5 line-style icons for volunteer onboarding, event coordination, chat, map targeting, and analytics. Use consistent stroke weight, brand accent colors, and simple friendly forms. Output as SVG."
  }
]
```

---

## 19) A/B test variants & KPI definitions

```json
[
  {
    "variant": "Trust-focused hero",
    "difference": "Emphasizes secure registration and compliance.",
    "expectedKPI": "Higher plan CTA conversion among cautious buyers.",
    "audienceSplit": "50/50 for all first-time visitors.",
    "duration": "2 weeks"
  },
  {
    "variant": "Action-focused hero",
    "difference": "Emphasizes quick setup and campaign activation.",
    "expectedKPI": "Higher start registration clicks.",
    "audienceSplit": "50/50 for visitors arriving from ads.",
    "duration": "2 weeks"
  },
  {
    "variant": "Bilingual hero",
    "difference": "Includes Hindi for local trust and accessibility.",
    "expectedKPI": "Improved engagement from regional markets.",
    "audienceSplit": "25/25/50 across hero variants.",
    "duration": "3 weeks"
  }
]
```

---

## 20) Rollout sprint plan

### Sprint 1 — Brand + public page polish
- Tasks:
  - Apply global UI kit and hero copy updates.
  - Update Home, Services, Pricing, About, and Support pages with new microcopy and CTAs.
  - Add `contact us` form spec and hero support copy.
- QA checks:
  - Verify responsive layouts and accessible text contrast.
  - Confirm CTA labels and button order appear consistently.
- Acceptance criteria:
  - Public pages use the new brand language and hero styles.
  - Contact form field labels and validation instructions are available.

### Sprint 2 — Payment-gated candidate registration
- Tasks:
  - Build payment order API and webhook handling.
  - Implement post-payment candidate registration form.
  - Add status badges and admin event logging.
- QA checks:
  - Verify payment order creation and webhook flows.
  - Validate registration field schema and document uploads.
- Acceptance criteria:
  - Candidate registration opens only after payment confirmation.
  - All required fields and consent are enforced.

### Sprint 3 — Candidate pages and analytics
- Tasks:
  - Polish candidate public pages and press kit content.
  - Add A/B test variants for hero/CTA copy.
  - Implement analytics event tracking for registration funnel.
- QA checks:
  - Confirm candidate pages load with updated copy.
  - Verify events fire for CTA clicks, payment success, registration submission.
- Acceptance criteria:
  - Campaign pages are consistent with brand voice.
  - Funnel metrics are available for at least two hero variants.
```
