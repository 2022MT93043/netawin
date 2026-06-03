# NetaWin Requirements Validation & Implementation Prompts

**Date**: June 3, 2026  
**Analysis Scope**: NETAWI~3.docx vs NetaWin_HLD_v2.docx vs Current Implementation  
**Status**: 📋 Comprehensive Analysis Complete

---

## Executive Summary

### What's Implemented ✅
- Basic public portal structure (React + Vite)
- HomePage with testimonial carousel (NEW - June 3)
- Service pages (basic structure)
- Pricing page (functional)
- Registration success page (NEW - June 3)
- 7 modern UI components (Carousel, TestimonialCard, ServiceCard, etc.)
- Modern design system with Tailwind CSS

### Critical Gaps ⚠️
- **Marketing Site**: Missing critical FR-MKT requirements (trust strip, ROI calculator, election countdown, lead form, merchant pages)
- **Service Detail Pages**: Only basic structure, missing detailed content and layouts per FR-SVC-001 through FR-SVC-006
- **Modern Styling**: Landing page needs enhanced visual hierarchy and marketing-focused design
- **Landing Page Sections**: Missing key sections (trust strip, ROI calculator, how-it-works, FAQ)
- **Integration**: Missing Razorpay merchant pages, cookie banner, WhatsApp chat widget
- **Multi-language Support**: Not implemented
- **Analytics & Tracking**: Cookie management and privacy controls not implemented
- **Lead Management**: Lead capture form integration missing

---

## Section 1: Public Marketing Website Requirements

### From Requirements (FR-MKT-*)

```
FR-MKT-001: Hero section with Hindi-English split headline
FR-MKT-002: Sticky navigation (Services, Pricing, Success Stories, Resources, Login, Start Now)
FR-MKT-003: Election countdown widget (state-aware)
FR-MKT-004: Trust strip (Razorpay, Meta, YouTube, WhatsApp, Google, Cloudflare, Bhashini)
FR-MKT-005: Services Grid (12-16 cards with icons, titles, benefits)
FR-MKT-006: ROI calculator (election type, constituency size, spend input)
FR-MKT-007: Pricing teaser (5 plans, monthly/event toggle)
FR-MKT-008: Testimonial carousel (photo, name, designation, constituency, outcome, quote)
FR-MKT-009: How-it-works section (3 steps with illustrations)
FR-MKT-010: Lead-capture form (name, mobile, election type, constituency, date + Turnstile)
FR-MKT-011: Footer (comprehensive with all required links)
FR-MKT-012: Hindi/English language toggle (localStorage)
FR-MKT-013: WhatsApp chat widget (bottom-right)
FR-MKT-014: Performance budget (Lighthouse ≥90, LCP <2.0s, CLS <0.1)
FR-MKT-015: SEO (schema.org, sitemap, robots.txt, OpenGraph, Twitter Card)
FR-MKT-016: Razorpay merchant pages linked from footer
FR-MKT-017: Grievance Officer page
FR-MKT-018: Newsletter signup (Resend)
FR-MKT-019: App store badges (Play Store, App Store)
FR-MKT-020: Custom 404/500 pages, status page link
```

### Implementation Status

| FR | Requirement | Status | Notes |
|---|---|---|---|
| FR-MKT-001 | Hero section | ⚠️ Partial | Basic structure, needs Hindi-English split |
| FR-MKT-002 | Sticky navigation | ✅ Implemented | Header component exists |
| FR-MKT-003 | Election countdown | ❌ Missing | Requires state detection, election data |
| FR-MKT-004 | Trust strip | ❌ Missing | Critical for credibility |
| FR-MKT-005 | Services grid | ⚠️ Partial | Created ServiceCard, needs content |
| FR-MKT-006 | ROI calculator | ❌ Missing | Complex interactive component |
| FR-MKT-007 | Pricing teaser | ✅ Implemented | Pricing page functional |
| FR-MKT-008 | Testimonial carousel | ✅ Implemented | Carousel component created June 3 |
| FR-MKT-009 | How-it-works section | ❌ Missing | Three-step visual section |
| FR-MKT-010 | Lead-capture form | ❌ Missing | Form + Cloudflare Turnstile integration |
| FR-MKT-011 | Footer | ⚠️ Partial | Basic footer, missing some links |
| FR-MKT-012 | Language toggle | ❌ Missing | i18n implementation needed |
| FR-MKT-013 | WhatsApp widget | ❌ Missing | Third-party integration |
| FR-MKT-014 | Performance budget | ❌ Not verified | Needs Lighthouse audit |
| FR-MKT-015 | SEO | ⚠️ Partial | Basic SEO, schema not implemented |
| FR-MKT-016 | Merchant pages | ❌ Missing | Links to external Razorpay pages |
| FR-MKT-017 | Grievance page | ❌ Missing | Legal compliance page |
| FR-MKT-018 | Newsletter signup | ❌ Missing | Resend integration |
| FR-MKT-019 | App badges | ❌ Missing | Coming later |
| FR-MKT-020 | Error pages | ❌ Missing | 404/500 pages |

---

## Section 2: Service Detail Pages Requirements

### From Requirements (FR-SVC-*)

```
FR-SVC-001: Hero band with service name, value prop, primary CTA (scroll-locked button)
FR-SVC-002: Who-is-this-for section (candidate types, election levels, pain points)
FR-SVC-003: Core features list with icons and descriptions
FR-SVC-004: Real-world use-case / campaign story
FR-SVC-005: Pricing relevance (which plans include this, add-ons available)
FR-SVC-006: Bottom CTA with lead form or upgrade prompt

Services Required at Launch (14 pages):
1. Multi-Channel Publishing
2. AI Content Studio (text, image, video script)
3. AI Speech Writer
4. Volunteer & Agent Network Manager
5. Voter Outreach (SMS, WhatsApp, Robocall, Door-to-Door)
6. Polling-Day Mode & Booth Tracking
7. Live Streaming
8. Press & Media Relations
9. Election Expenditure Tracker
10. Booth-Level Historical Intelligence
11. Auto-generated Public Mini-Site
12. Multi-Language Support
13. Field-Staff CRM (for parties/consultants)
14. Plan 4 White-Label (for parties)
```

### Implementation Status

| Page | Structure | Content | CTA | Status |
|---|---|---|---|---|
| Multi-Channel Publishing | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| AI Content Studio | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| AI Speech Writer | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| Volunteer Network | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| Voter Outreach | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| Polling-Day Mode | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| Live Streaming | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| Press & Media | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| Expenditure Tracker | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| Booth Analytics | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| Mini-Site | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| Multi-Language | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| Field-Staff CRM | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |
| White-Label | ❌ Missing | ❌ Missing | ❌ Missing | ❌ Not Started |

---

## Section 3: Design System & Modern Styling

### Current Status ✅
- 7 Modern UI components created
- Tailwind CSS design system
- Responsive mobile-first design
- Color palette (Primary #2563eb, Accent #f97316)
- Typography scale
- Shadow & border radius system

### Needs Enhancement 📌
- Landing page hero needs more visual impact
- Service cards need better visual differentiation
- Trust strip needs professional styling
- How-it-works section needs step indicators
- Lead form needs validation styling
- Mobile navigation needs refinement

---

## Section 4: Critical Missing Features (By Priority)

### 🔴 CRITICAL (Block Launch) - Priority 1

1. **Landing Page Enhancement** - Modern hero with split headline
2. **Trust Strip Component** - Vendor logos for credibility
3. **Service Detail Pages** - 14 pages with complete content
4. **Razorpay Merchant Pages** - Privacy, Terms, Refund, etc.
5. **Lead Capture Form** - With Cloudflare Turnstile
6. **Cookie Banner** - DPDP compliance
7. **Election Countdown Widget** - State-aware
8. **Performance Optimization** - Lighthouse score ≥90

### 🟡 IMPORTANT (Before Beta) - Priority 2

1. **ROI Calculator** - Interactive component
2. **How-it-Works Section** - Three-step visual
3. **Multi-language Support** - i18n framework
4. **WhatsApp Chat Widget** - Customer support
5. **Newsletter Signup** - Resend integration
6. **SEO Schema Markup** - schema.org implementation
7. **Grievance Officer Page** - Legal compliance
8. **Custom Error Pages** - 404/500

### 🟢 NICE-TO-HAVE (Phase 2) - Priority 3

1. **App Store Badges** - iOS/Android links
2. **Blog Section** - Content marketing
3. **Testimonial Videos** - Rich media
4. **Partner Logos** - Enterprise section
5. **Case Studies** - Success stories
6. **FAQ Section** - Common questions
7. **Glossary** - Political terms

---

## Implementation Prompts (Ordered by Dependency & Priority)

### PROMPT 1️⃣: Enhance Landing Page Hero Section with Modern Design

**Objective**: Create a high-impact hero section with Hindi-English split headline, modern design patterns, and primary CTAs.

**Requirements**:
- Split headline: Hindi and English
- Candidate photo placeholder mockup
- Primary CTA "Start My Campaign" 
- Secondary CTA "Watch 90-second demo"
- Background gradient or hero image
- Responsive design (mobile, tablet, desktop)
- Scroll animation cues

**Scope**:
- Modify HomePage hero section
- Add bilingual text support
- Implement modern styling (gradients, shadows, animations)
- Add call-to-action buttons with hover states
- Ensure Lighthouse performance

**Components to Create/Modify**:
- HomePage.tsx (hero section)
- HeroSection component (enhance with bilingual support)

**Success Criteria**:
- Hero loads in <2 seconds on 4G
- Visually matches modern SaaS landing pages
- Both Hindi and English text render correctly
- CTAs are prominent and clickable

---

### PROMPT 2️⃣: Create Trust Strip Component with Vendor Logos

**Objective**: Build a professional trust strip displaying partner logos (Razorpay, Meta, YouTube, WhatsApp, Google, Cloudflare, Bhashini).

**Requirements**:
- Display logos in horizontal strip
- Include payment-secured badge
- Responsive grid (mobile: 2 cols, tablet: 4 cols, desktop: 6 cols)
- Hover effects on logos
- Caption: "Trusted by..." or similar

**Scope**:
- Create TrustStrip.tsx component
- Add logo assets to public folder
- Implement responsive grid with Tailwind
- Add hover animations

**Components to Create**:
- TrustStrip.tsx (new component)
- Update HomePage to include trust strip

**Success Criteria**:
- All logos render correctly
- Responsive on all screen sizes
- Professional appearance
- <50KB total image size

---

### PROMPT 3️⃣: Create 14 Service Detail Pages with Modern Template

**Objective**: Build a consistent template and implement 14 service detail pages for all platform features.

**Requirements**:
- Hero band with service name, value proposition, scroll-locked CTA
- Who-is-this-for section (candidate types, election levels, pain points)
- Core features list (icons + descriptions)
- Real-world use case / campaign story
- Pricing relevance (which plans include, add-ons)
- Bottom CTA (lead form or upgrade)

**Services to Create Pages For**:
1. Multi-Channel Publishing
2. AI Content Studio
3. AI Speech Writer
4. Volunteer & Agent Network Manager
5. Voter Outreach
6. Polling-Day Mode & Booth Tracking
7. Live Streaming
8. Press & Media Relations
9. Election Expenditure Tracker
10. Booth-Level Historical Intelligence
11. Auto-generated Public Mini-Site
12. Multi-Language Support
13. Field-Staff CRM
14. Plan 4 White-Label

**Scope**:
- Create ServiceDetailPage.tsx template component
- Create individual page components for each service
- Implement routing
- Add content for each service
- Apply modern styling

**Components to Create**:
- ServiceDetailTemplate.tsx
- 14 individual page components
- Update router with new routes

**Success Criteria**:
- All 14 pages load correctly
- SEO URLs work (netawin.com/services/service-name)
- Each page loads in <2 seconds
- Content is compelling and conversion-focused

---

### PROMPT 4️⃣: Create Razorpay Merchant Compliance Pages

**Objective**: Build merchant pages required for Razorpay merchant approval.

**Requirements**:
- Privacy Policy
- Terms of Service
- Refund Policy
- Cancellation Policy
- Shipping Policy (applicable to digital goods)
- Grievance Officer contact page
- Contact/Support page

**Scope**:
- Create 7 new page components
- Link from footer
- Ensure compliance with Razorpay requirements
- Professional legal tone

**Components to Create**:
- PrivacyPage.tsx
- TermsPage.tsx
- RefundPage.tsx
- CancellationPage.tsx
- ShippingPage.tsx
- GrievanceOfficerPage.tsx
- ContactPage.tsx

**Success Criteria**:
- All pages link correctly from footer
- Content meets Razorpay requirements
- Legally compliant language
- Clear structure and easy navigation

---

### PROMPT 5️⃣: Implement Lead Capture Form with Cloudflare Turnstile

**Objective**: Build a lead capture form with anti-spam protection and CRM integration.

**Requirements**:
- Form fields: name, mobile, election type, constituency, target election date
- Cloudflare Turnstile CAPTCHA integration
- Form validation (real-time)
- Success message on submission
- Integration with field-staff CRM
- State-based round-robin assignment

**Scope**:
- Create LeadForm.tsx component
- Integrate Turnstile
- Add form validation
- Implement API endpoint for submissions
- Add success/error handling

**Components to Create**:
- LeadForm.tsx component
- API endpoint handler
- Success confirmation component

**Success Criteria**:
- Form submits successfully
- CAPTCHA verification works
- Data stored in database
- User sees confirmation message
- No false positives/negatives

---

### PROMPT 6️⃣: Create Cookie Banner with DPDP Compliance

**Objective**: Implement DPDP-compliant cookie management system with granular consent controls.

**Requirements**:
- Banner on first visit: Accept All, Reject Non-Essential, Customize
- Cookie categories: Essential, Analytics (Plausible), Marketing (Meta Pixel, Google Ads)
- Selection persisted 12 months in first-party cookie
- Server-side script loading enforcement
- Privacy Settings page for preferences

**Scope**:
- Create CookieBanner.tsx component
- Create CookiePreferences.tsx page
- Implement cookie storage logic
- Add server-side script loader
- Add consent tracking

**Components to Create**:
- CookieBanner.tsx
- CookiePreferences.tsx
- useConsent.ts hook
- ScriptLoader.ts utility

**Success Criteria**:
- Banner appears only on first visit
- Cookie preferences respected
- Scripts load/unload based on consent
- Privacy page shows collected data
- DPDP compliance verified

---

### PROMPT 7️⃣: Create Election Countdown Widget

**Objective**: Build state-aware election countdown widget showing upcoming elections.

**Requirements**:
- Detect visitor's state (from IP or localStorage)
- Display next major election date
- Show countdown timer
- Include "Be ready" CTA button
- Update based on state changes

**Scope**:
- Create ElectionCountdown.tsx component
- Implement geolocation/IP detection
- Create election dates database
- Add countdown timer logic
- Responsive design

**Components to Create**:
- ElectionCountdown.tsx
- useElectionData.ts hook
- electionDates.json data file

**Success Criteria**:
- Correctly detects state
- Shows accurate election date
- Countdown updates in real-time
- CTA is functional
- Works across all states

---

### PROMPT 8️⃣: Implement Modern How-It-Works Section

**Objective**: Create a three-step visual section explaining the registration and usage process.

**Requirements**:
- 3 steps: Pay & Register, Connect Channels, Run Campaign
- Small illustration/icon per step
- Descriptive text for each step
- Visual connectors between steps
- Responsive design
- Animation on scroll

**Scope**:
- Create HowItWorks.tsx component
- Design/source icons for each step
- Implement step styling
- Add scroll animation

**Components to Create**:
- HowItWorks.tsx component
- StepCard.tsx sub-component
- Icons/illustrations

**Success Criteria**:
- 3 steps display clearly
- Mobile-responsive layout
- Smooth animations
- Illustrations are professional
- Text is clear and concise

---

### PROMPT 9️⃣: Create ROI Calculator Component

**Objective**: Build an interactive calculator showing estimated reach and coverage gains.

**Requirements**:
- Input fields: election type, constituency size, current spend
- Output: estimated reach gain, ground-coverage gain
- Interactive with real-time calculations
- Visual results display
- Mobile-friendly

**Scope**:
- Create ROICalculator.tsx component
- Implement calculation logic
- Design result display
- Add mobile responsiveness

**Components to Create**:
- ROICalculator.tsx
- useROICalculation.ts hook

**Success Criteria**:
- Calculations are accurate
- Responsive on all devices
- User-friendly interface
- Results display clearly
- Performance is smooth

---

### PROMPT 🔟: Add Multi-Language Support (i18n)

**Objective**: Implement multi-language support for Hindi, English, and other Indian languages.

**Requirements**:
- Language toggle in navigation (localStorage persistence)
- Phase 1: Hindi + English
- Phase 2: Bengali, Tamil, Telugu, Marathi
- All UI text translatable
- Language selector on header/footer

**Scope**:
- Set up i18n framework (react-i18next)
- Create translation files for all languages
- Update all components for translation keys
- Add language toggle component
- Persist language preference

**Components to Modify**:
- All page components
- Header navigation
- Footer

**Infrastructure**:
- react-i18next setup
- Translation JSON files
- useLanguage hook

**Success Criteria**:
- Language toggle works
- All text translates correctly
- Mobile and desktop support
- Performance not affected
- Persists across sessions

---

### PROMPT 1️⃣1️⃣: Create WhatsApp Chat Widget

**Objective**: Implement WhatsApp chat widget for customer support.

**Requirements**:
- Anchored bottom-right of screen
- Opens WhatsApp conversation on click
- Shows support hours
- Minimize/maximize functionality
- Mobile and desktop compatible
- Does not obstruct content

**Scope**:
- Create WhatsAppWidget.tsx component
- Implement positioning and animations
- Link to support WhatsApp number
- Add responsive behavior

**Components to Create**:
- WhatsAppWidget.tsx

**Success Criteria**:
- Widget displays correctly
- Opens WhatsApp without errors
- Doesn't interfere with page content
- Mobile responsive
- Accessible on all pages

---

### PROMPT 1️⃣2️⃣: Create Newsletter Signup Component

**Objective**: Build newsletter signup form integrated with Resend email service.

**Requirements**:
- Form with email input
- Subscribe button
- Success/error messages
- Integration with Resend
- Spam protection

**Scope**:
- Create NewsletterSignup.tsx component
- Implement form validation
- Integrate Resend API
- Add success/error handling

**Components to Create**:
- NewsletterSignup.tsx

**Success Criteria**:
- Form submits successfully
- Email validates correctly
- Confirmation sent via Resend
- User sees success message
- No errors on submission

---

### PROMPT 1️⃣3️⃣: Implement SEO Schema Markup

**Objective**: Add schema.org structured data for SEO optimization.

**Requirements**:
- Organization schema
- Product schema
- LocalBusiness schema (India)
- FAQPage schema
- BreadcrumbList for navigation
- OpenGraph + Twitter Card meta tags

**Scope**:
- Create schema generation utilities
- Add meta tags to pages
- Implement structured data
- Update HEAD tags

**Components to Create**:
- seoUtils.ts
- SchemaMarkup component

**Success Criteria**:
- Schema validates in Google's tool
- Rich snippets appear in search results
- All required tags present
- No validation errors
- Better SERP appearance

---

### PROMPT 1️⃣4️⃣: Create Grievance Officer Compliance Page

**Objective**: Build legally required grievance officer page per IT Rules 2021.

**Requirements**:
- Grievance officer name, designation, email, phone
- Resolution SLA (24-48 hours)
- Grievance submission form
- Process explanation
- Contact information display

**Scope**:
- Create GrievanceOfficerPage.tsx
- Add form component
- Implement contact details
- Add SLA information

**Components to Create**:
- GrievanceOfficerPage.tsx
- GrievanceForm.tsx

**Success Criteria**:
- Page displays all required information
- Form works correctly
- Contact details are accurate
- Compliant with IT Rules 2021
- Mobile responsive

---

### PROMPT 1️⃣5️⃣: Create Custom 404 and 500 Error Pages

**Objective**: Build professional error pages with helpful navigation and status page links.

**Requirements**:
- 404 page: Friendly message, helpful links, search
- 500 page: System error message, status page link
- Both maintain site branding
- Quick navigation back home
- Contact support option

**Scope**:
- Create ErrorPage.tsx component
- Create 404Page.tsx
- Create 500Page.tsx
- Add to routing error handling

**Components to Create**:
- ErrorPage.tsx template
- NotFoundPage.tsx (404)
- ServerErrorPage.tsx (500)

**Success Criteria**:
- Pages display on routing errors
- User can navigate back
- Status page link present
- Professional appearance
- Maintains branding

---

### PROMPT 1️⃣6️⃣: Optimize Performance - Achieve Lighthouse Score ≥90

**Objective**: Optimize all pages to meet Lighthouse performance budget.

**Requirements**:
- Lighthouse Performance ≥ 90
- LCP < 2.0s on 4G
- CLS < 0.1
- FID < 100ms
- All service detail pages in <2 seconds

**Scope**:
- Audit all pages with Lighthouse
- Optimize images (next/image)
- Implement code splitting
- Optimize fonts
- Minimize CSS/JS
- Use CDN caching
- Lazy load below-the-fold content

**Activities**:
- Image optimization
- CSS/JS minification
- Code splitting
- Font optimization
- Caching strategy
- Network optimization

**Success Criteria**:
- Lighthouse score ≥90 verified
- LCP meets <2.0s target
- CLS <0.1 confirmed
- All pages pass
- Mobile profile passes

---

### PROMPT 1️⃣7️⃣: Enhance Services Grid with Better Visual Differentiation

**Objective**: Improve service cards visual design with better icons, descriptions, and hover effects.

**Requirements**:
- Larger, professional service icons
- Enhanced descriptions (2-3 lines)
- Better card differentiation
- Improved hover animations
- Color coding by category

**Scope**:
- Enhance ServiceCard component
- Add better icons
- Improve typography
- Add category colors
- Enhance animations

**Success Criteria**:
- Cards look more professional
- Better visual hierarchy
- Improved user engagement
- Smooth animations
- Clear differentiation

---

### PROMPT 1️⃣8️⃣: Create Detailed Testimonials Content

**Objective**: Replace placeholder testimonials with real or realistic customer success stories.

**Requirements**:
- 6-8 testimonials with:
  - Professional photos
  - Name and designation
  - Constituency and election type
  - Win/loss outcome
  - Compelling quote
  - Quantifiable results

**Scope**:
- Create testimonial data structure
- Replace placeholder content
- Add more testimonial cards to carousel
- Ensure diverse representation

**Success Criteria**:
- Testimonials are compelling
- Diverse representation
- Carousel displays all testimonials
- Professional appearance
- Authentic-sounding quotes

---

### PROMPT 1️⃣9️⃣: Add FAQ Section to Landing Page

**Objective**: Create FAQ section addressing common candidate questions.

**Requirements**:
- 8-10 common questions
- Accordion-style display
- Search functionality
- Schema markup for FAQPage
- Mobile responsive

**Scope**:
- Create FAQ.tsx component
- Create FAQ data file
- Implement accordion
- Add search
- Add schema markup

**Components to Create**:
- FAQ.tsx component
- FAQAccordion.tsx
- useSearch hook

**Success Criteria**:
- FAQ displays correctly
- Accordion works smoothly
- Search filters questions
- Schema markup valid
- Mobile responsive

---

### PROMPT 2️⃣0️⃣: Refine Footer with Complete Link Structure

**Objective**: Build comprehensive footer with all required links and sections.

**Requirements**:
- Services links (all 14 services)
- Pricing, Success Stories, Blog
- Privacy, Terms, Refund, Cancellation, Shipping
- Grievance Officer, Contact, Careers
- Partner, Press Kit, Sitemap
- Status page link
- App store badges (placeholder)
- Social handles

**Scope**:
- Enhance Footer component
- Organize links by category
- Add responsive grid
- Implement link routing
- Add external links

**Success Criteria**:
- All links present
- Well organized
- Mobile responsive
- Professional appearance
- All external links work

---

---

### PROMPT 2️⃣1️⃣: Create Enhanced Navigation with Colorful Submenus

**Objective**: Build a modern, colorful navigation menu with dropdown submenus for services and features.

**Requirements**:
- Sticky header navigation
- Mega dropdown for Services menu (grid layout with icons)
- Category-based color coding (5-6 categories)
- Smooth animations on hover
- Mobile-optimized hamburger menu with accordion submenus
- Active state indicators
- Search functionality in mobile menu

**Categories with Colors**:
1. Content Creation (Purple) - AI Content, AI Speech, Templates
2. Publishing (Blue) - Multi-Channel, WhatsApp, SMS
3. Team Management (Green) - Agents, Volunteers, Team Settings
4. Analytics & Insights (Orange) - Geo Heatmap, Analytics, Booth Intelligence
5. Compliance (Red) - Expenditure Tracker, KYC, Consent Manager
6. Events & Campaigns (Teal) - Event Planning, Live Streaming, Polls

**Scope**:
- Enhance Header.tsx component
- Create MegaDropdown.tsx sub-component
- Create MobileMenu.tsx with accordion
- Add navigation data structure
- Implement color-coded categories
- Add animations and transitions

**Components to Create/Modify**:
- Header.tsx (enhance)
- MegaDropdown.tsx (new)
- MobileMenu.tsx (new)
- NavigationData.ts (new)

**Success Criteria**:
- Mega menu displays 14+ services organized by category
- Color coding visually distinct
- Mobile menu accessible and easy to navigate
- Smooth animations without lag
- All links functional

---

### PROMPT 2️⃣2️⃣: Create Multiple Feature Carousel Sections

**Objective**: Build multiple carousel sections showcasing different feature sets with colorful cards.

**Requirements**:
- Feature Carousel 1: Campaign Features (Content, Publishing, Analytics)
- Feature Carousel 2: Team Collaboration (Agents, Volunteers, Task Management)
- Feature Carousel 3: Compliance & Reporting (Expenditure, KYC, Audit)
- Feature Carousel 4: Integrations (Razorpay, Meta, WhatsApp, YouTube)
- Each carousel has: Icon, Title, Description, Use Case, Color badge
- Auto-play with pause on hover
- Pagination dots and arrow controls
- Mobile responsive (shows 1-3 items per view)

**Scope**:
- Create FeatureCarousel.tsx component (reusable)
- Create 4 carousel sections with different data
- Add colorful feature cards
- Implement autoplay logic
- Add responsive breakpoints

**Components to Create**:
- FeatureCarousel.tsx (generic carousel component)
- FeatureCard.tsx (card variant)
- featureCategoriesData.ts (data file with 4 categories)

**Success Criteria**:
- All 4 carousels display correctly
- Smooth auto-play transitions
- Mobile shows 1 item, tablet 2, desktop 3
- Colors visually appealing
- No performance lag with multiple carousels

---

### PROMPT 2️⃣3️⃣: Create Colorful Service Category Sections

**Objective**: Build colorful section blocks representing each major service category with gradient backgrounds.

**Requirements**:
- 6 main category sections with unique gradient backgrounds
- Each section: Category title, icon, description, 3-4 featured service cards, CTA button
- Alternating layout (text-image, image-text)
- Gradient animations on scroll
- Pricing highlights per category
- Mobile responsive grid

**Categories**:
1. Content Creation Studio (Purple gradient)
   - Services: AI Content, AI Speech Writer, Template Library
   
2. Multi-Channel Publishing (Blue gradient)
   - Services: WhatsApp, SMS, Social Media, Live Streaming
   
3. Team & Volunteer Management (Green gradient)
   - Services: Agent Management, Volunteer Network, Task Tracking
   
4. Analytics & Intelligence (Orange gradient)
   - Services: Geo Heatmap, Booth Analytics, Performance Tracking
   
5. Compliance & Legal (Red gradient)
   - Services: Expenditure Tracker, KYC, DPDP Consent Manager
   
6. Election Day & Ground Operations (Teal gradient)
   - Services: Polling Day Mode, Event Planning, Crowd Estimation

**Scope**:
- Create CategorySection.tsx component
- Create 6 section components with unique gradients
- Add colorful gradient backgrounds
- Implement scroll animations
- Add responsive grid layout

**Components to Create**:
- CategorySection.tsx (template)
- 6 individual category components
- categoryData.ts (with all categories and services)

**Success Criteria**:
- 6 categories display with unique gradients
- Smooth animations on scroll
- Service cards are clickable and link to detail pages
- Mobile responsive and readable
- Color contrasts meet accessibility standards

---

### PROMPT 2️⃣4️⃣: Create Comprehensive Sample Data Fixtures

**Objective**: Build complete sample data context for realistic platform demonstration.

**Requirements**:
- 5-10 sample candidates with realistic profiles
- Sample campaigns with dates and metrics
- Sample team members with roles
- Sample content pieces (social posts, speeches, press releases)
- Sample voter data segments
- Sample analytics data (reach, engagement)
- Sample events and rallies
- Sample testimonials (real-looking profiles)

**Data Structure**:
```
Sample Candidates (10):
- Name, party, constituency, election level
- Profile metrics (team size, content published)
- Campaign status, start/end dates

Sample Campaigns (5):
- Title, candidate, start date, status
- Content published, reach, engagement
- Team members involved

Sample Team (15):
- Roles: Campaign Manager, Content Creator, Agent, Volunteer
- Assignment to areas/constituencies
- Activity logs

Sample Content (20):
- Type: post, speech, press release
- Status, published date, reach
- Engagement metrics

Sample Analytics:
- Daily reach progression
- Engagement by channel
- Audience demographics
```

**Scope**:
- Create mockData/ directory with data files
- Create fixtures for each entity type
- Create factory functions for data generation
- Add realistic metrics and timestamps
- Ensure data consistency across entities

**Files to Create**:
- mockData/candidates.ts
- mockData/campaigns.ts
- mockData/team.ts
- mockData/content.ts
- mockData/analytics.ts
- mockData/events.ts
- mockData/index.ts (unified export)

**Success Criteria**:
- 50+ realistic data points
- Consistent relationships between entities
- Metrics look realistic
- Data usable for screenshots and demos
- Easy to extend for more samples

---

### PROMPT 2️⃣5️⃣: Create Interactive Service Detail Pages with Tabs & Accordions

**Objective**: Enhance service detail pages with interactive tabs and expandable sections for detailed information.

**Requirements**:
- Service overview section (hero with CTA)
- Tab navigation: Overview, Features, Use Cases, Pricing, FAQ
- Expandable feature sections with icons and descriptions
- Use case accordion cards showing:
  - Scenario title
  - Before/after comparison
  - Metrics improvement
  - Customer quote
- Pricing table showing plan inclusion
- Related services section at bottom
- Interactive demos or videos (placeholders)

**Tab Structure**:
- **Overview**: Service description, key benefits, who it's for
- **Features**: 5-8 detailed features with icons, descriptions, benefits
- **Use Cases**: 3-4 expandable use case scenarios
- **Pricing**: Plan comparison table, add-on options
- **FAQ**: 5-6 common questions about this service

**Scope**:
- Create ServiceDetailPage.tsx with tab navigation
- Create TabContent.tsx component
- Create FeatureAccordion.tsx
- Create UseCaseCard.tsx
- Create PricingComparison.tsx
- Implement smooth tab switching
- Add animations for accordion expansion

**Components to Create/Modify**:
- ServiceDetailPage.tsx (enhance with tabs)
- TabNavigation.tsx (new)
- TabContent.tsx (new)
- FeatureAccordion.tsx (new)
- UseCaseCard.tsx (new)

**Success Criteria**:
- All tabs functional and content loads smoothly
- Accordions expand/collapse smoothly
- Pricing table is clear and easy to compare
- Use cases are compelling and realistic
- Mobile responsive and accessible

---

### PROMPT 2️⃣6️⃣: Create Success Story / Case Study Pages

**Objective**: Build compelling success story pages showcasing real candidate/party wins using the platform.

**Requirements**:
- 5-8 detailed case study pages with:
  - Candidate/party profile with photo
  - Election level and constituency
  - Campaign goal and challenge
  - NetaWin solution used (services)
  - Results with metrics (reach, engagement, votes)
  - Timeline with milestones
  - Testimonial quote
  - Before/after screenshots
  - Key learnings section
  - CTA: "Learn how we can help your campaign"

**Case Study Structure**:
- Hero section with candidate photo and basic info
- Challenge section (problem statement)
- Solution section (services used, strategy)
- Results section (metrics dashboard)
- Timeline section (campaign journey)
- Testimonial section
- Key takeaways (lessons learned)
- CTA section

**Scope**:
- Create CaseStudyPage.tsx template
- Create 5-8 case study pages
- Create realistic metrics and data
- Add photo placeholders
- Implement responsive design
- Add schema markup for rich snippets

**Components to Create**:
- CaseStudyPage.tsx (template)
- 5-8 individual case study components
- CaseStudyCard.tsx (for listing)
- ResultsMetrics.tsx (with data visualization)

**Success Criteria**:
- 5-8 compelling case studies created
- Realistic metrics and stories
- Professional appearance with good visuals
- Mobile responsive
- All CTAs functional

---

### PROMPT 2️⃣7️⃣: Create Integration & Partner Showcase Page

**Objective**: Build a dedicated page showcasing all platform integrations and partner services.

**Requirements**:
- Integration categories: Payment, Messaging, Social Media, Tools, AI Services
- Partner cards showing:
  - Partner logo and name
  - Integration type and use case
  - "Learn more" link
  - Implementation status badge (Available/Coming Soon)
- Featured integrations section (top 8)
- Integration timeline (launch dates)
- API documentation link
- Custom integration request form
- Platform ecosystem diagram

**Integration Categories**:
1. **Payment & Billing** (Razorpay, primary; Fast2SMS, fallback)
2. **Messaging & Communication** (WhatsApp 360dialog, SMS MSG91, Telegram)
3. **Social Media** (Facebook/Meta, YouTube, Instagram, Twitter/X, LinkedIn)
4. **Video & Streaming** (YouTube Live, Cloudflare Stream)
5. **AI & Language** (Groq, OpenAI, Claude, Bhashini, IndicTrans)
6. **Analytics & Tracking** (PostHog, Plausible)
7. **Infrastructure** (Cloudflare, Railway, Vercel, Supabase)

**Scope**:
- Create IntegrationsPage.tsx
- Create PartnerCard.tsx component
- Create IntegrationCategory.tsx component
- Create ecosystem diagram
- Add integration data structure

**Components to Create**:
- IntegrationsPage.tsx
- PartnerCard.tsx
- IntegrationCategory.tsx
- integrationData.ts

**Success Criteria**:
- 15+ integrations displayed with clear categorization
- Professional partner cards with logos
- Integration status clear (Available/Coming Soon)
- Responsive and accessible
- Links to documentation work

---

### PROMPT 2️⃣8️⃣: Create Rich Media Landing Sections (Video & Interactive Elements)

**Objective**: Add rich media sections to landing page with videos, interactive demos, and animations.

**Requirements**:
- Hero video section (background video or embedded YouTube)
- Interactive product demo section (clickable feature walkthrough)
- Video testimonials section (3-4 candidate video testimonials)
- Animation-rich statistics section (counting up to final numbers)
- Interactive feature comparison (hover to reveal details)
- 3D effect sections (parallax scrolling)
- Embedded product walkthrough (interactive tour)
- Quiz/assessment tool (for candidate readiness)

**Video & Media Requirements**:
- Hero video (2-3 min product overview)
- 4x testimonial videos (30-45 sec each)
- Feature demo animations (5-10 sec clips)
- Interactive product tour (guided walkthrough)

**Scope**:
- Create VideoHero.tsx component
- Create VideoTestimonial.tsx component
- Create InteractiveDemo.tsx component
- Create AnimatedStats.tsx component
- Create ParallaxSection.tsx component
- Create ProductTour.tsx component
- Create CandidateQuiz.tsx component
- Add video placeholders and instructions

**Components to Create**:
- VideoHero.tsx
- VideoTestimonial.tsx
- InteractiveDemo.tsx
- AnimatedStats.tsx
- ParallaxSection.tsx
- ProductTour.tsx
- CandidateQuiz.tsx

**Success Criteria**:
- Video embeds load without errors
- Animations are smooth (60fps)
- Interactive elements are responsive
- Mobile-friendly video playback
- Quiz saves and shows results

---

### PROMPT 2️⃣9️⃣: Create Marketing Pages for Specific Audience Segments

**Objective**: Build dedicated marketing pages targeting different user segments (candidates, parties, consultants, field staff).

**Requirements**:
- Candidate-focused page: Solo campaign management, simple setup, personal profiles
- Political Party page: Multi-candidate management, centralized branding, team coordination
- Consultant/Professional page: Client portfolio, white-label options, advanced features
- Field Staff page: Lead generation, commission tracking, bulk registration

**Each Page Contains**:
- Segment-specific hero with relevant messaging
- Segment-specific use cases and scenarios
- Feature highlights tailored to segment
- Success stories from similar users
- Pricing relevant to segment
- FAQ for segment-specific questions
- Segment-specific CTA

**Scope**:
- Create SegmentLandingPage.tsx template
- Create 4 individual segment pages
- Create segment-specific data
- Implement routing for each segment
- Add segment indicators in navigation

**Components to Create**:
- SegmentLandingPage.tsx
- 4 individual segment components
- segmentData.ts

**Success Criteria**:
- 4 distinct segment pages created
- Messaging resonates with each segment
- Routes are SEO-friendly (/for-candidates, /for-parties, etc.)
- All CTAs segment-specific
- Mobile responsive

---

### PROMPT 3️⃣0️⃣: Create Navigation Card System for Service Discovery

**Objective**: Build an interactive card-based navigation system for exploring services and features.

**Requirements**:
- Service discovery grid (16-20 cards)
- Each card has: Icon, title, short description, color badge (category), click to explore
- Interactive filtering by category (buttons at top)
- Search functionality to find services
- Smooth animations on card interaction
- Mobile-friendly responsive layout
- Recommended services section (based on use case)
- "Explore" CTA on each card

**Features**:
- Category filter buttons with color coding
- Real-time search through services
- Animated card interactions (scale, shadow on hover)
- Mobile shows 1 column, tablet 2 columns, desktop 3-4 columns
- Pinned favorites (top recommended)
- Recently viewed services

**Scope**:
- Create ServiceDiscoveryGrid.tsx component
- Create FilterButtons.tsx component
- Create ServiceSearchBox.tsx component
- Create interactiveServiceData.ts
- Implement filtering and search logic
- Add animations and transitions

**Components to Create**:
- ServiceDiscoveryGrid.tsx
- FilterButtons.tsx
- ServiceSearchBox.tsx
- ServiceCard.tsx (enhanced)
- interactiveServiceData.ts

**Success Criteria**:
- Grid displays 16+ services with categories
- Filter buttons work smoothly
- Search finds services in real-time
- Cards have smooth animations
- Mobile responsive and intuitive

---

## Updated Section: Enhanced UI/UX Features (Prompts 21-30)

### Critical Additions Summary

**Navigation & Structure** (Prompts 21, 30):
- Colorful mega-dropdown navigation with submenu organization
- Interactive card-based service discovery system
- Better information architecture for users

**Carousels & Dynamic Content** (Prompt 22):
- Multiple feature carousels by category
- Auto-play with pause on hover
- Responsive multi-item display

**Visual Design** (Prompt 23):
- 6 colorful service category sections
- Gradient backgrounds and animations
- Alternating text/image layouts

**Content & Data** (Prompts 24-26):
- Comprehensive sample data for realistic demos
- Interactive tabs and accordions in service pages
- 5-8 compelling case studies with metrics

**Rich Media** (Prompts 27-28):
- Video integrations and testimonials
- Interactive product demos
- Partner showcase page

**Audience Segmentation** (Prompt 29):
- 4 dedicated landing pages for different user types
- Segment-specific messaging and CTAs

---

## Implementation Sequence Recommendation (Updated)

### Phase 1: Critical Foundation (Week 1)
1. **PROMPT 1**: Enhanced landing page hero
2. **PROMPT 2**: Trust strip component
3. **PROMPT 4**: Razorpay merchant pages

### Phase 2: Core Experience & Data (Week 2)
4. **PROMPT 24**: Sample data fixtures
5. **PROMPT 3**: Service detail pages (all 14)
6. **PROMPT 5**: Lead capture form
7. **PROMPT 6**: Cookie banner

### Phase 3: Navigation & Discovery (Week 3)
8. **PROMPT 21**: Enhanced navigation with submenus
9. **PROMPT 30**: Service discovery card system
10. **PROMPT 7**: Election countdown widget

### Phase 4: Carousels & Sections (Week 4)
11. **PROMPT 22**: Multiple feature carousels
12. **PROMPT 23**: Colorful service category sections
13. **PROMPT 25**: Interactive service detail tabs

### Phase 5: Content & Social Proof (Week 5)
14. **PROMPT 26**: Case study pages
15. **PROMPT 27**: Integration showcase page
16. **PROMPT 29**: Audience segment landing pages
17. **PROMPT 8**: How-it-works section

### Phase 6: Enhancement & Polish (Week 6)
18. **PROMPT 28**: Rich media sections (videos, demos)
19. **PROMPT 9**: ROI calculator
20. **PROMPT 10**: Multi-language support

### Phase 7: Engagement & Compliance (Week 7)
21. **PROMPT 11**: WhatsApp widget
22. **PROMPT 12**: Newsletter signup
23. **PROMPT 14**: Grievance officer page
24. **PROMPT 15**: Error pages

### Phase 8: SEO & Performance (Week 8)
25. **PROMPT 13**: SEO schema markup
26. **PROMPT 16**: Performance optimization
27. **PROMPT 17**: Service grid enhancement
28. **PROMPT 18**: Testimonials content

### Phase 9: Final Polish (Week 9)
29. **PROMPT 19**: FAQ section
30. **PROMPT 20**: Footer refinement

---

## Comprehensive Validation Checklist

### By Feature Area

**Landing Page & Navigation** ✅/❌
- [ ] Modern hero section implemented
- [ ] Split headline (Hindi/English)
- [ ] Colorful mega-dropdown navigation (6 categories)
- [ ] Trust strip with logos
- [ ] Services grid (14+ cards)
- [ ] Service discovery card system
- [ ] How-it-works section
- [ ] ROI calculator
- [ ] Testimonial carousel
- [ ] Feature carousels (4 categories)
- [ ] Rich media sections (videos, demos)
- [ ] Lead capture form
- [ ] Footer complete

**Service Pages & Content** ✅/❌
- [ ] All 14 service detail pages created
- [ ] Interactive tabs & accordions per service
- [ ] Consistent template design
- [ ] Professional content & use cases
- [ ] SEO optimized
- [ ] Mobile responsive
- [ ] CTAs functional
- [ ] Related services links

**Marketing & Social Proof** ✅/❌
- [ ] 5-8 compelling case study pages
- [ ] Partner/integration showcase page
- [ ] 4 audience segment landing pages
- [ ] Video testimonials embedded
- [ ] Success metrics displayed
- [ ] Before/after comparisons
- [ ] Candidate segment page
- [ ] Party segment page
- [ ] Consultant segment page
- [ ] Field staff segment page

**Design & Visual Elements** ✅/❌
- [ ] 6 colorful service category sections
- [ ] Gradient backgrounds & animations
- [ ] Colorful feature cards
- [ ] Modern component library
- [ ] Consistent color scheme
- [ ] Professional typography
- [ ] Smooth animations
- [ ] Hover effects on interactive elements

**Sample Data & Demo** ✅/❌
- [ ] 10+ sample candidates
- [ ] 5+ sample campaigns
- [ ] 15+ sample team members
- [ ] 20+ sample content pieces
- [ ] Sample voter segments
- [ ] Sample analytics data
- [ ] Sample events/rallies
- [ ] Realistic metrics throughout

**Legal/Compliance** ✅/❌
- [ ] Privacy Policy
- [ ] Terms of Service
- [ ] Refund Policy
- [ ] Cancellation Policy
- [ ] Shipping Policy
- [ ] Grievance Officer page
- [ ] Cookie Banner (DPDP)
- [ ] DPDP compliance verified

**Technical Quality** ✅/❌
- [ ] Performance ≥90 Lighthouse
- [ ] LCP < 2.0s
- [ ] CLS < 0.1
- [ ] FID < 100ms
- [ ] SEO schema markup
- [ ] Mobile responsive
- [ ] Accessibility (WCAG AA)
- [ ] No console errors

**Marketing & Engagement** ✅/❌
- [ ] Multi-language support (i18n)
- [ ] WhatsApp widget
- [ ] Newsletter signup
- [ ] Email integration (Resend)
- [ ] Lead tracking & CRM
- [ ] Analytics installed
- [ ] Product tour/demo
- [ ] Interactive quizzes

---

## Success Metrics

After implementing all 30 prompts:

### Performance Metrics
1. **Lighthouse Score**: ≥90 on all pages
2. **Load Time**: LCP < 2.0s on 4G, FCP < 1.5s
3. **Stability**: CLS < 0.1, FID < 100ms

### Engagement Metrics
4. **Feature Carousel**: >60% interaction rate
5. **Service Cards**: >40% click-through to details
6. **Video Content**: >50% play rate on testimonials
7. **Quiz/Interactive**: >35% completion rate

### Conversion Metrics
8. **Lead Form**: <3% bounce rate, >5% submission rate
9. **Segment Pages**: 8-12% conversion to signup
10. **Case Studies**: >25% click through to services

### SEO & Visibility
11. **Indexing**: 100% of pages indexed by Google
12. **Featured Snippets**: 5+ snippets earned
13. **Backlinks**: 10+ from partner sites
14. **Organic Traffic**: Projected 200+ monthly organic visitors at launch

### Compliance & Legal
15. **DPDP Compliance**: ✅ Verified and certified
16. **IT Rules 2021**: ✅ All requirements met
17. **Razorpay Merchant**: ✅ Approved for live transactions
18. **SEO Schema**: ✅ All tags validated by Google

### User Experience
19. **Mobile Score**: ≥95 on Lighthouse
20. **Accessibility**: ≥95 WCAG AA compliance
21. **User Satisfaction**: >4.5/5 on engagement metrics
22. **Time on Site**: >2 min average session duration

### Language Support
23. **Languages**: Hindi + English (Phase 1), +4 regional (Phase 2)
24. **Translation Quality**: Native speaker review complete
25. **Locale Support**: All 5 language variants deployable

### Demo & Content Quality
26. **Sample Data**: 50+ realistic data points
27. **Case Studies**: 8 professionally written, with metrics
28. **Videos**: 4+ testimonial videos, 2+ feature demos
29. **Rich Media**: Images optimized, <50KB per image
30. **Freshness**: All content updated last 7 days

---

## Risk Mitigation & Rollback Plan

**Performance Issues**:
- If Lighthouse < 80, defer image optimization, use external CDN
- If LCP > 3s, implement more aggressive code splitting
- If CLS > 0.15, reduce animation complexity

**Content Quality**:
- If case studies not compelling, use anonymized real scenarios
- If videos delayed, use animated explainer videos as interim
- If sample data insufficient, generate synthetic data via APIs

**Technical Challenges**:
- If i18n complex, defer Phase 2 languages to Phase 2
- If schema markup validation fails, use Google's validation tool
- If accessibility fails, prioritize critical elements first

**Timeline Extensions**:
- Phase 1 (Weeks 1-2): Must complete for launch readiness
- Phase 2-5 (Weeks 3-6): Can extend by 1-2 weeks if needed
- Phase 6-9 (Weeks 7-9): Can defer non-critical items to Phase 2 launch

---

## Next Steps

### Week 1: Discovery & Planning
1. Review this 30-prompt comprehensive report
2. Prioritize based on business goals
3. Plan resource allocation
4. Set up development environment

### Weeks 2-9: Implementation
1. Execute prompts in recommended Phase sequence
2. Validate each implementation against requirements
3. Perform code reviews after each phase
4. Run Lighthouse audits weekly
5. Gather internal feedback

### Week 10: Testing & Optimization
1. Full QA testing across all features
2. Performance optimization and tuning
3. Accessibility audit and fixes
4. Content review and updates

### Week 11: Launch Preparation
1. Beta testing with external stakeholders
2. Fix critical issues
3. Performance final tuning
4. Launch readiness review

### Week 12+: Post-Launch
1. Monitor analytics and engagement
2. Gather user feedback
3. Iterate on underperforming sections
4. Plan Phase 2 enhancements

---

**Report Generated**: June 3, 2026  
**Analysis Duration**: Comprehensive multi-document requirements analysis  
**Prompts Ready**: 30 detailed, actionable implementation prompts  
**Total Implementation Scope**: 
- **Features**: 80+ individual feature components
- **Pages**: 30+ distinct public pages
- **Components**: 50+ reusable UI components
- **Content**: 8+ case studies, 10+ sample data fixtures, 20+ marketing sections
- **Languages**: 2 phase i18n support (Hindi/English Phase 1, +4 regional Phase 2)
- **Integrations**: 15+ partner integrations showcased

**Estimated Implementation Time**: 8-9 weeks (1 developer), 5-6 weeks (2 developers), 3-4 weeks (3 developers)  
**Estimated Launch Date**: Mid-July 2026 (starting June 3)

---

## Quick Reference: Prompts by Category

### Navigation & Discovery (3 prompts)
- **PROMPT 21**: Enhanced Navigation with Submenus
- **PROMPT 30**: Service Discovery Card System  
- **PROMPT 2**: Trust Strip (foundation)

### Carousels & Dynamic (2 prompts)
- **PROMPT 22**: Multiple Feature Carousels
- **PROMPT 1**: Landing Page Hero

### Visual Design (2 prompts)
- **PROMPT 23**: Colorful Service Categories
- **PROMPT 17**: Service Grid Enhancement

### Content & Data (3 prompts)
- **PROMPT 24**: Sample Data Fixtures
- **PROMPT 25**: Interactive Detail Pages
- **PROMPT 26**: Case Studies

### Rich Media & Engagement (3 prompts)
- **PROMPT 28**: Video & Interactive Media
- **PROMPT 27**: Integration Showcase
- **PROMPT 29**: Audience Segments

### Compliance & Technical (6 prompts)
- **PROMPT 4**: Merchant Pages
- **PROMPT 5**: Lead Form
- **PROMPT 6**: Cookie Banner
- **PROMPT 13**: SEO Schema
- **PROMPT 14**: Grievance Page
- **PROMPT 16**: Performance

### Marketing & Growth (4 prompts)
- **PROMPT 10**: Multi-language
- **PROMPT 11**: WhatsApp Widget
- **PROMPT 12**: Newsletter
- **PROMPT 18**: Testimonials

### Experience & Polish (7 prompts)
- **PROMPT 3**: Service Detail Pages
- **PROMPT 7**: Election Countdown
- **PROMPT 8**: How-It-Works
- **PROMPT 9**: ROI Calculator
- **PROMPT 15**: Error Pages
- **PROMPT 19**: FAQ
- **PROMPT 20**: Footer
