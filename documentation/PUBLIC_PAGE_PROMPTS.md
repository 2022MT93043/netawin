# NetaWin Public Pages — Step-by-step Prompt Pack

Overview

This file contains a numbered set of ready-to-run prompts (for an LLM, designer, or copywriter) to iteratively improve the public-facing pages, replace OTP with a payment-gated candidate registration flow, and design contact/auth forms. Run prompts in order; after each prompt, review results and implement changes.

Format for each prompt
- Intent: short description
- LLM Prompt: copy-paste-ready prompt
- Inputs: what you must provide (variables)
- Expected output: recommended formats (Markdown, JSON, CSS, code)

---

1) Global visual identity (Foundations)
- Intent: Create a modern UI kit and CSS utility snippets that drive the public site look.
- LLM Prompt:
"Produce a modern NetaWin UI kit with these design constraints: primary palette #2563eb, #3b82f6, accent #f97316; neutral surfaces; Inter + Noto Sans Devanagari fonts; rounded containers (16–24px); spacing scale 4, 8, 12, 16, 24, 32; strong CTA gradient and outline variants; accessible WCAG AA contrast; mobile-first responsive rules.
Output:
  - CSS custom properties and Tailwind theme/token suggestions
  - Responsive utility class examples for hero, cards, buttons, panels
  - 3 hero layout variants with compact markup examples
  - A brief color contrast report
Return as a Markdown document with code blocks."
- Inputs: none
- Expected output: Markdown with CSS and Tailwind snippets, markup examples, and contrast notes.

2) Home page — Hero variants (5x)
- Intent: Produce five hero copy + layout variants for the Home page.
- LLM Prompt:
"For the NetaWin Home page, create 5 hero variants: Inspirational, Trust-driven, Action-oriented, Short punchline, and Bilingual (English + Hindi). For each variant provide:
  - headline (max 8 words)
  - subhead (1–2 sentences)
  - 3 CTAs with microcopy
  - 2–3 supporting bullet benefits
  - hero image suggestion and accessibility alt text
Return as a JSON array with objects containing variant, headline, subhead, ctas [{label, microcopy}], bullets, image_suggestion, and alt_text."
- Inputs: optional target audience (default: campaign managers and candidate clients)
- Expected output: JSON array.

2a) Page-specific copy refresh — Candidates & clients
- Intent: Refresh key public pages so every section attracts candidates, campaign managers, and client organizations.
- LLM Prompt:
"For NetaWin public pages, produce page-specific hero and section copy that appeals to candidates, campaign teams, and client organizations. Include Home, About, Services, Pricing, Support, Contact, and Auth/Login/Register. For each page provide:
  - hero headline (max 8 words)
  - hero subhead (1–2 sentences)
  - 3 CTA labels with short microcopy
  - 3 page-specific benefit bullets
  - 1 trust or credibility line
Return as JSON keyed by page: home, about, services, pricing, support, contact, auth. Keep the tone confident, modern, and conversion-focused, with emphasis on secure pay-first registration, compliance, campaign performance, and accessible public portal value."
- Inputs: optional target audience (default: candidates + campaign clients)
- Expected output: JSON.

2b) Public site architecture — pages, menus, footer
- Intent: Expand site navigation and footer links so visitors can discover services and processes for small organizations through high-level election campaigns.
- LLM Prompt:
"Design a public site page hierarchy, header menu, submenu, and footer structure for NetaWin. Include pages for:
  - Home
  - About
  - Services
  - Pricing
  - Support
  - Contact
  - Login/Register
  - Small organization campaign support
  - Local election (Gram Panchayat / MLA)
  - High-level election campaign support (MP / statewide)
  - School & college voter outreach
  - Compliance & DPDP
  - KYC & payment process
For each nav item provide:
  - label
  - URL slug
  - parent menu or footer section
  - short purpose sentence
Also provide 4 footer link groups with labels and page lists for service details, process explainers, customer support, and legal.
Keep language clear, process-oriented, and helpful for organizations of all sizes. Return as JSON."
- Inputs: none
- Expected output: JSON.

3) Home page — Trust strip & metrics
- Intent: Create short trust lines, a testimonial, and conversion-focused metrics for the Home page.
- LLM Prompt:
"Provide 4 short trust lines, one testimonial with quote + author details, and 3 metric blurbs (value + label). Keep language concise, credible, and conversion-focused.
Return as JSON with trust_lines[], testimonial {quote, author, role}, and metrics[]."
- Inputs: optional existing metrics or credibility signals
- Expected output: JSON.

4) Services listing — card copy + hover states
- Intent: Improve each service card's title, summary, hover prompt, and CTA.
- LLM Prompt:
"Given this list of services: [campaign-management, geo-targeting, ai-content, whatsapp-sms, election-day, volunteer-network, compliance, press-media, analytics], produce for each:
  - title/tagline (6–8 words)
  - short summary (12–15 words)
  - hover microcopy (6–10 words)
  - primary CTA label
Return as JSON keyed by slug."
- Inputs: optional custom service list
- Expected output: JSON.

5) Service detail — outcome-first rewrite
- Intent: Create modern, benefit-led content for a single service detail page with section-based structure.
- LLM Prompt:
"For the service `{service}` produce a polished service page draft with the following sections:
  - Hero headline (outcome-focused, 6–10 words)
  - Hero subhead (1–2 sentences)
  - 3 measured outcomes (each 6–10 words with a measurable claim if possible)
  - A short 'Who for' list of 3 target roles
  - 3 short customer stories (1–2 sentences each)
  - A brief features/benefits section with 3 bullets
  - A clear primary CTA label and supporting microcopy
Return as Markdown with section headings, short paragraphs, and bullet lists so the page reads like a modern service detail landing page."
- Inputs: service slug (e.g., `geo-targeting`)
- Expected output: Markdown.

6) Pricing — plan pitches and detailed microcopy
- Intent: Position each pricing tier with outcome-focused plan messaging, measurable benefit bullets, and add-on upsell copy.
- LLM Prompt:
"For plans Starter, Growth, Pro, Enterprise produce a JSON object keyed by plan name with these fields:
  - positioning: one-line pricing pitch
  - outcomes: an array of 2 measurable benefit bullets
  - upsell: one short add-on microcopy line
  - highlight: one sentence describing the primary campaign advantage for this tier
Return as JSON keyed by plan name."
- Inputs: plan names
- Expected output: JSON.

7) About page — founder message + timeline
- Intent: Craft a founder message in English and Hindi, plus an achievement timeline.
- LLM Prompt:
"Write a 60–90 word founder message in English and a matching Hindi version. Provide 4 timeline bullet milestones with year and one-line description. Keep tone confident, trust-first, and mission-driven. Output as Markdown."
- Inputs: founder name (optional)
- Expected output: Markdown.

8) Support page — contact microcopy + SLA
- Intent: Create support page hero copy, urgent contact microcopy, SLA wording, and FAQ starters.
- LLM Prompt:
"Write a short support hero (headline + subhead), a boxed urgent-contact message, a single response SLA line (for example 'Response within 24 hours on business days'), and 3 FAQ starter questions. Return as JSON with hero, urgent_contact, sla, and faqs."
- Inputs: support email/phone
- Expected output: JSON.

9) Contact form — full spec (labels, placeholders, validations, success text)
- Intent: Define a complete Contact Us form spec ready for implementation.
- LLM Prompt:
"Design a Contact Us form with fields: Name, Organization (optional), Email, Phone, Category (select), Message, Attachment (optional), Consent checkbox, and Turnstile hint. For each field provide: label, placeholder, validation rules, error message, and example value. Also provide a success message and admin notification email subject/body. Return as JSON schema."
- Inputs: none
- Expected output: JSON schema.

10) Auth header & links — Login/Register UX
- Intent: Design compact auth header copy and registration flow messaging.
- LLM Prompt:
"Design header auth copy for Login and Register with two UI variants: inline desktop links and a mobile icon/drawer variant. For Register, produce two flow options: social quick registration and full registration after payment. Include microcopy for 'Remember me', 'Forgot password', and password rules. Output as Markdown."
- Inputs: social providers list
- Expected output: Markdown.

11) Payment-gated registration — user-facing flow copy
- Intent: Replace OTP with a pay-first registration flow and screen copy.
- LLM Prompt:
"Design user-facing copy for a payment-gated candidate registration flow with these steps:
  1) Choose plan + summary
  2) Payment (checkout microcopy, refund notice)
  3) Post-payment registration form (fields list and short helpers)
  4) Thank you / activation next steps
For each step provide: header, brief instructions, form field labels/placeholders, validation guidance, and success copy. Also provide email and SMS templates for payment confirmation and registration activation. Return as structured JSON."
- Inputs: list of plans
- Expected output: JSON.

12) Registration form fields (developer-ready)
- Intent: Produce a concrete registration form schema with validation patterns.
- LLM Prompt:
"Produce a JSON schema for the candidate registration form including fields, types, required flags, regex validation for phone/email/ID, max file size for uploads, and consent checkbox text. Also include server-side validation rules and suggested error codes/messages."
- Inputs: country (IN)
- Expected output: JSON schema.

13) Activation & notification templates
- Intent: Create transactional email/SMS templates for payment, registration, KYC, and activation.
- LLM Prompt:
"Write short transactional templates (subject + body) for: Payment received, Registration received, KYC required, KYC approved, Profile live. Provide both a formal and a friendly variant plus a short SMS version for each."
- Inputs: company name, support email
- Expected output: Markdown containing templates.

14) API contract prompts (developer)
- Intent: Generate API endpoint specs for the payment-gated registration workflow.
- LLM Prompt:
"Produce OpenAPI-style JSON or YAML snippets for endpoints: POST /api/v1/billing/subscription/order, POST /api/v1/billing/webhook, POST /api/v1/candidate/register, GET /api/v1/candidate/:id/status. Include request/response examples, required fields, auth, and possible error responses. Return as OpenAPI YAML or JSON."
- Inputs: auth model (JWT)
- Expected output: OpenAPI YAML/JSON.

15) DB model & migration prompt
- Intent: Define the candidate schema, KYC attachment relation, status enum, and sample SQL migration.
- LLM Prompt:
"Produce a Postgres table definition for `candidates` including fields: id, name, email, phone, plan_id, payment_status, kyc_status (enum), kyc_documents (relation), created_at, updated_at. Provide recommended indexes and a SQL migration snippet. Return as SQL plus short explanatory notes."
- Inputs: none
- Expected output: SQL snippet.

16) Admin UI microcopy & status badges
- Intent: Create concise admin badge labels and lifecycle log messages.
- LLM Prompt:
"Provide concise admin UI badge labels and one-line log messages for events: order created, payment confirmed, registration saved, kyc uploaded, kyc approved, profile live, profile rejected. Return as JSON."
- Inputs: none
- Expected output: JSON.

17) Contact form accessibility & privacy (DPDP)
- Intent: Create consent and privacy microcopy for forms.
- LLM Prompt:
"Provide DPDP-compliant consent checkbox text (short + long), a cookie banner short text, and a one-sentence privacy summary for candidate registration."
- Inputs: company/legal name
- Expected output: Markdown.

18) Hero illustration prompts (assets)
- Intent: Create generation prompts for hero illustration assets.
- LLM Prompt:
"For each asset (nomination sketch, victory sketch, campaign hero flat, volunteer network icon set) write a short image-generation prompt specifying style (pencil sketch with transparent background), colors (accent palette), composition, focal point, and suggested file format/size. Return as a JSON array."
- Inputs: target dimensions
- Expected output: JSON.

19) A/B test variants & KPI definitions
- Intent: Define three hero copy/visual variants and the KPIs to test.
- LLM Prompt:
"Create 3 hero/CTA variants to A/B test. For each variant provide: a one-line difference from baseline, expected KPI (signup %, plan click), recommended audience split, and test duration recommendation. Return as JSON."
- Inputs: baseline metrics (optional)
- Expected output: JSON.

20) Rollout sprint plan
- Intent: Produce a 3-sprint rollout checklist for safe implementation.
- LLM Prompt:
"Create a 3-sprint implementation plan: Sprint 1 (Hero + Contact + small CSS kit), Sprint 2 (Payment-gated registration, APIs, migrations), Sprint 3 (Candidate pages polish, A/B experiments, analytics). For each sprint list dev tasks, QA checks, copy approvals, and acceptance criteria. Return as Markdown."
- Inputs: sprint length (2 weeks default)
- Expected output: Markdown checklist.

---

Execution notes
- Run prompts in numeric order. For developer prompts (API, SQL, JSON schemas), request 'format as code blocks' to copy directly.
- After each prompt, save the outputs into a review doc and decide whether to apply to the codebase.
- If you want, I can run any single prompt now and apply generated copy into the repo.

---
