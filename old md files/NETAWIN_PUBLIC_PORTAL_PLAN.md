# NetaWin Public Portal Plan

## Purpose

This document defines the public-facing portal for NetaWin and provides an ordered list of prompts to build it end to end.

It covers:
- Marketing website pages
- Candidate / party registration and payment flow
- Candidate mini-sites and press pages
- Compliance, consent, and resource pages
- Backend support needed for public portal operations

## Portal Goals

1. Convert public visitors into paying campaign subscribers.
2. Communicate NetaWin value for candidates, parties, and campaign operatives.
3. Support tiered plan selection and pay-before-profile registration.
4. Provide candidate/party mini-sites, press kits, and event pages.
5. Include compliance pages for DPDP, privacy, and legal trust.

## Portal Architecture

### Top-level public sections
- Home
- About
- Services
- Pricing
- Register
- Candidates / Mini-Sites
- Events / Press
- Resources
- Legal / Compliance
- Contact

### Recommended public routes
- `/`
- `/about`
- `/services`
- `/services/campaign-management`
- `/services/geo-targeting`
- `/services/ai-content`
- `/services/whatsapp-sms`
- `/services/election-day`
- `/services/volunteer-network`
- `/services/compliance`
- `/services/press-media`
- `/pricing`
- `/plans/compare`
- `/faq`
- `/contact`
- `/support`
- `/status`
- `/legal/terms`
- `/legal/privacy`
- `/legal/dpdp`
- `/legal/cookie-policy`

### Registration & onboarding routes
- `/register`
- `/register/verify`
- `/register/plan`
- `/register/checkout`
- `/register/kyc`
- `/onboarding`
- `/refund-policy`
- `/auth/login`
- `/auth/forgot-password`
- `/auth/reset-password`

### Candidate / party mini-site routes
- `/candidate/:slug`
- `/candidate/:slug/press-kit`
- `/candidate/:slug/events`
- `/candidate/:slug/grievance`
- `/candidate/:slug/consent`
- `/candidate/:slug/media`
- `/candidate/:slug/volunteer`

### Campaign/public content routes
- `/campaigns/:id`
- `/press-releases`
- `/events`
- `/events/:id`
- `/booth-history`

### Compliance & consent routes
- `/consent`
- `/consent/self-service`
- `/compliance/dpdp`
- `/compliance/privacy`
- `/compliance/anti-fraud`
- `/compliance/kyc`

## Key Portal Features

- Landing page optimized for campaign customer conversion
- Service detail pages with SEO-friendly public URLs
- Plan discovery and pricing comparison
- OTP-based mobile registration and prospect gating
- Pay-before-profile anti-fraud flow
- Payment checkout and Razorpay subscription flow
- KYC upload and verification status
- Automatically generated public candidate mini-sites
- Press kit hosting on candidate mini-sites
- Event and rally public pages
- Voter consent self-service portal
- Public grievance/contact forms
- FAQ, support, status, and legal pages

## Backend support for the public portal

Suggested backend endpoints required for the portal:

- `GET /api/v1/public/plans`
- `GET /api/v1/public/services`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/otp/verify`
- `POST /api/v1/billing/subscription/order`
- `POST /api/v1/billing/checkout/session`
- `POST /api/v1/billing/webhook` (Razorpay)
- `POST /api/v1/kyc/start`
- `GET /api/v1/candidate/public/:slug`
- `GET /api/v1/candidate/public/:slug/press-kit`
- `GET /api/v1/candidate/public/:slug/events`
- `POST /api/v1/candidate/public/:slug/grievance`
- `GET /api/v1/consent/public/:candidateSlug`
- `POST /api/v1/consent/public/:candidateSlug/withdraw`

## Ordered Prompts

Use these prompts in order to implement the portal fully.

### Prompt 1: Define the portal structure
"Review the existing `nw-frontend` router and create a public portal route map for NetaWin. Include all marketing pages, service detail pages, pricing pages, candidate mini-sites, registration/payments, compliance pages, and support pages. Keep the new public routes separate from the existing protected `/dashboard` routes."

### Prompt 2: Build the public layout and navigation
"Implement a public site layout component in `nw-frontend` with a top navigation bar, responsive mobile menu, footer, and CTA buttons. The nav should include Home, Services, Pricing, Register, Candidates, Resources, and Contact. Use a layout that can be reused across marketing pages and candidate mini-sites."

### Prompt 3: Create the Home landing page
"Build the public landing page for NetaWin with a bilingual hero, campaign value proposition, plan highlights, election countdown, trust logos, and primary CTA buttons: Start My Campaign and Watch Demo. Ensure the landing page introduces core capabilities such as campaign management, geo-targeting, AI content, election-day coordination, and volunteer management."

### Prompt 4: Add service detail pages
"Create dedicated service detail pages for Campaign Management, Geo Opportunity, AI Content, WhatsApp/SMS publishing, Election Day, Volunteer Network, Compliance, Press Media, and Analytics. Each page should follow a consistent template: hero, who it is for, core capabilities, outcomes, and CTA. Ensure they are addressable URLs for SEO."

### Prompt 5: Implement pricing and plan discovery
"Build the public pricing page in `nw-frontend` using the backend plan config from `nw-backend/src/config/plans.config.ts`. Display Starter, Growth, Pro, and Enterprise plans with features, price, and recommended badge. Add a plan comparison matrix and a CTA to choose a plan."

### Prompt 6: Create the registration and pay-before-profile flow
"Implement the registration flow on the public portal so visitors can create a campaign prospect. Use OTP mobile verification first, then plan selection, then payment checkout. Do not create a candidate profile until payment succeeds. The flow should support pay-before-profile and display the minimum paid trial recommendation."

### Prompt 7: Add payment checkout and subscription integration
"Build the payment checkout page and integrate it with the backend billing subscription APIs. The checkout should create a Razorpay order, handle success/failure, and transition the user into KYC onboarding. Ensure the payment page is protected by verified mobile OTP and shows plan summary."

### Prompt 8: Implement KYC and onboarding wizard
"Create the post-payment KYC onboarding page and status experience. Include form fields for name, government ID upload, selfie/liveness, and document type selection. Display verification status and limit access until KYC clears, matching the minimum subscription flow."

### Prompt 9: Build candidate mini-site pages
"Create auto-generated candidate/party mini-sites with public pages for profile, manifesto, gallery, press kit, event calendar, grievance form, consent link, and volunteer signup. Each mini-site should use candidate branding, SEO metadata, open graph tags, and a QR landing page."

### Prompt 10: Add press kit and event pages
"Implement press kit pages and event pages on candidate mini-sites. The press kit page should host high-res photos, manifestos, PDFs, and press releases. Event pages should show event type, location, schedule, permission status, and public RSVP or map links."

### Prompt 11: Add compliance, consent, and support pages
"Create public compliance pages for DPDP consent, privacy, cookie policy, anti-fraud registration, and KYC. Add a voter consent self-service portal page, a grievance form, FAQ, contact, and support resource pages."

### Prompt 12: Connect backend endpoints and test flows
"Verify and extend backend routes for public plan list, registration, OTP verification, subscription order, payment webhook, KYC, and candidate public data. Add integration tests to cover the landing page through registration, payment, candidate mini-site rendering, and consent pages."

## Execution Notes

- Keep all portal changes within `nw-frontend` and the public-facing API in `nw-backend`.
- Reuse existing auth and billing modules where possible.
- Keep the public portal separate from the protected dashboard paths.
- Ensure the portal is SEO-friendly, fast, and compliant with DPDP and payment regulations.

## Recommended File

Use this single document as the implementation guide for the portal and execute the prompts in sequence to complete the feature set.
