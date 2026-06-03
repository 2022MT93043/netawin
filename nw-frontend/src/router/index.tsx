import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

// Auth Pages
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';

// Public Portal Pages
import HomePage from '@/pages/public/HomePage';
import AboutPage from '@/pages/public/AboutPage';
import ServicesPage from '@/pages/public/ServicesPage';
import ServiceDetailPage from '@/pages/public/ServiceDetailPage';
import PricingPage from '@/pages/public/PricingPage';
import CandidatePublicPage from '@/pages/public/CandidatePublicPage';
import CandidateSubPage from '@/pages/public/CandidateSubPage';
import CandidatePressKitPage from '@/pages/public/candidate/CandidatePressKitPage';
import CandidateEventsPage from '@/pages/public/candidate/CandidateEventsPage';
import CandidateGalleryPage from '@/pages/public/candidate/CandidateGalleryPage';
import CandidateGrievancePage from '@/pages/public/candidate/CandidateGrievancePage';
import CandidateConsentPage from '@/pages/public/candidate/CandidateConsentPage';
import CandidateVolunteerPage from '@/pages/public/candidate/CandidateVolunteerPage';
import CandidateQRCodePage from '@/pages/public/candidate/CandidateQRCodePage';
import ComparePlansPage from '@/pages/public/ComparePlansPage';
import PublicContentPage from '@/pages/public/PublicContentPage';
import StaticPublicPage from '@/pages/public/StaticPublicPage';
import ConsentSelfServicePage from '@/pages/public/ConsentSelfServicePage';
import SupportPage from '@/pages/public/SupportPage';
import UsageTermsPage from '@/pages/public/UsageTermsPage';
import CompliancePage from '@/pages/public/CompliancePage';
import ConsentPage from '@/pages/public/ConsentPage';

// Dashboard
import DashboardPage from '@/pages/DashboardPage';

// Campaign Pages
import CampaignsPage from '@/pages/campaigns/CampaignsPage';
import CreateCampaignPage from '@/pages/campaigns/CreateCampaignPage';
import CampaignDetailPage from '@/pages/campaigns/CampaignDetailPage';

// Content Pages
import ContentListPage from '@/pages/content/ContentListPage';
import ContentCreatePage from '@/pages/content/ContentCreatePage';
import ContentApprovalPage from '@/pages/content/ContentApprovalPage';

// Publishing, Agents, Voters
import PublishingPage from '@/pages/publishing/PublishingPage';
import AgentsPage from '@/pages/agents/AgentsPage';
import VotersPage from '@/pages/voters/VotersPage';

// Analytics & Geo
import AnalyticsPage from '@/pages/analytics/AnalyticsPage';
import GeoHeatmapPage from '@/pages/geo/GeoHeatmapPage';
import ElectionDayPage from '@/pages/geo/ElectionDayPage';
import ExpensePage from '@/pages/geo/ExpensePage';
import PressPage from '@/pages/geo/PressPage';
import PressFormPage from '@/pages/geo/PressFormPage';
import RegistrationSuccessPage from '@/pages/public/RegistrationSuccessPage';

// Billing
import BillingPage from '@/pages/billing/BillingPage';
import BillingHistoryPage from '@/pages/billing/BillingHistoryPage';
import PlanSelectionPage from '@/pages/billing/PlanSelectionPage';

// Settings
import SettingsPage from '@/pages/settings/SettingsPage';
import TeamSettingsPage from '@/pages/settings/TeamSettingsPage';

// Notifications
import NotificationsPage from '@/pages/notifications/NotificationsPage';

// Admin Pages
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import CandidateListPage from '@/pages/admin/CandidateListPage';
import ModerationQueuePage from '@/pages/admin/ModerationQueuePage';
import FeatureFlagsPage from '@/pages/admin/FeatureFlagsPage';
import ManagePlanFeaturesPage from '@/pages/admin/ManagePlanFeaturesPage';
import KycManagementPage from '@/pages/auth/KycManagementPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'about', element: <AboutPage /> },
      {
        path: 'services',
        children: [
          { index: true, element: <ServicesPage /> },
          {
            path: 'small-organization',
            element: (
              <StaticPublicPage
                title="Small Organization Campaign Support"
                description="Campaign support and onboarding tools for village councils, local NGOs, and small organizational teams."
                sections={[
                  {
                    title: 'What we support',
                    content: (
                      <div className="space-y-3">
                        <p>Tools for Gram Panchayat and community-level campaigns, local outreach, and volunteer mobilisation.</p>
                        <p>Pay-first candidate onboarding, KYC, and a public portal that makes small campaigns easier to run.</p>
                      </div>
                    ),
                  },
                  {
                    title: 'Why it matters',
                    content: (
                      <div className="space-y-3">
                        <p>Small organisations need simple campaign workflows, trusted registration, and voter-facing pages for transparency.</p>
                        <p>NetaWin delivers those capabilities with localised support and compliance-ready processes.</p>
                      </div>
                    ),
                  },
                ]}
              />
            ),
          },
          {
            path: 'local-election',
            element: (
              <StaticPublicPage
                title="Local Election Campaign Support"
                description="Support for Gram Panchayat and MLA-level campaigns with field coordination, voter contact, and public reporting." 
                sections={[
                  {
                    title: 'Local campaign focus',
                    content: (
                      <div className="space-y-3">
                        <p>Build precise voter outreach for constituency and ward-level campaigns using regional data and volunteer management.</p>
                        <p>Manage candidate pages, event notices, and consent workflows designed for local election audiences.</p>
                      </div>
                    ),
                  },
                  {
                    title: 'Core benefits',
                    content: (
                      <div className="space-y-3">
                        <p>Quick registration, localized messaging, and campaign pages built for grassroots trust.</p>
                        <p>Integrated compliance and data controls keep public engagement transparent and secure.</p>
                      </div>
                    ),
                  },
                ]}
              />
            ),
          },
          {
            path: 'high-level-election',
            element: (
              <StaticPublicPage
                title="High-Level Election Campaign Support"
                description="Campaign operations for MP, statewide, and large constituency teams with robust voter outreach and analytics." 
                sections={[
                  {
                    title: 'Scale with confidence',
                    content: (
                      <div className="space-y-3">
                        <p>Run coordinated campaigns across districts and constituencies with volunteer, media, and analytics support.</p>
                        <p>NetaWin helps larger teams maintain compliance, payment security, and consistent public messaging.</p>
                      </div>
                    ),
                  },
                  {
                    title: 'High-impact features',
                    content: (
                      <div className="space-y-3">
                        <p>Large-scale campaign workflows, voter targeting, and public portal transparency for high-stakes elections.</p>
                        <p>Candidate onboarding and KYC are managed with secure payment-first processes.</p>
                      </div>
                    ),
                  },
                ]}
              />
            ),
          },
          {
            path: 'school-college',
            element: (
              <StaticPublicPage
                title="School & College Voter Outreach"
                description="Campus outreach, student engagement, and voter awareness campaigns for schools, colleges, and educational institutions." 
                sections={[
                  {
                    title: 'Student campaign support',
                    content: (
                      <div className="space-y-3">
                        <p>Create student-led public pages, event invites, and volunteer coordination for campus voter drives.</p>
                        <p>Deliver transparent outreach with consent management and safe campaign messaging.</p>
                      </div>
                    ),
                  },
                  {
                    title: 'Campus-ready outcomes',
                    content: (
                      <div className="space-y-3">
                        <p>Run outreach programs that connect students with registration, events, and civic education resources.</p>
                        <p>Keep campaigns accessible, compliant, and easy to manage for educational teams.</p>
                      </div>
                    ),
                  },
                ]}
              />
            ),
          },
          { path: ':serviceId', element: <ServiceDetailPage /> },
        ],
      },
      { path: 'pricing', element: <PricingPage /> },
      { path: 'plans/compare', element: <ComparePlansPage /> },
      { path: 'faq', element: <StaticPublicPage title="FAQ" description="Frequently asked questions about NetaWin public portal, onboarding, and campaign operations." sections={[
          { title: 'General questions', content: (
            <div className="space-y-4">
              <div>
                <p className="font-semibold">How do I start a campaign with NetaWin?</p>
                <p>Begin by registering on the public portal, selecting a plan, completing payment, and then finishing candidate registration and KYC.</p>
              </div>
              <div>
                <p className="font-semibold">Is candidate onboarding protected by KYC?</p>
                <p>Yes. NetaWin requires KYC verification after payment to ensure campaign registration is secure and compliant.</p>
              </div>
              <div>
                <p className="font-semibold">How is my data protected?</p>
                <p>NetaWin follows privacy and DPDP controls to limit data collection, secure personal information, and support consent withdrawal.</p>
              </div>
            </div>
          ) },
          { title: 'Consent and compliance', content: (
            <div className="space-y-4">
              <p>Use the consent self-service portal to review your consent preferences, withdraw permissions, or request data access.</p>
              <p>Read the privacy, cookie, and anti-fraud policies for detailed information about campaign compliance.</p>
            </div>
          ) },
        ]} /> },
      { path: 'contact', element: <StaticPublicPage title="Contact" description="Reach NetaWin for campaign registration support, payment assistance, and candidate onboarding guidance." sections={[
          { title: 'Talk to our campaign team', content: (
            <div className="space-y-4">
              <p className="font-semibold">Email</p>
              <p>support@netawin.example.com</p>
              <p className="font-semibold">Phone</p>
              <p>+91 98765 43210</p>
              <p className="font-semibold">Office hours</p>
              <p>Monday to Friday, 9:00 AM to 6:00 PM IST</p>
            </div>
          ) },
          { title: 'Need help with registration or payment?', content: (
            <div className="space-y-4">
              <p>Use this page for campaign sign-up support, payment checkout questions, and candidate profile activation guidance.</p>
              <p>Include your campaign name and preferred launch date when you reach out so we can fast-track your onboarding.</p>
            </div>
          ) },
          { title: 'Urgent support and SLA', content: (
            <div className="space-y-4">
              <p>Need a fast answer? We prioritise candidate registration, payment, and compliance issues first.</p>
              <p>We aim to respond within 24 hours on business days for campaign onboarding requests.</p>
            </div>
          ) },
        ]} /> },
      { path: 'support', element: <SupportPage /> },
      { path: 'status', element: <PublicContentPage title="Status" description="See the latest platform status and scheduled maintenance notifications." /> },
      { path: 'legal/terms', element: <UsageTermsPage /> },
      { path: 'legal/privacy', element: <StaticPublicPage title="Privacy Policy" description="Learn how NetaWin collects, stores, and protects personal data for public portal users." sections={[
          { title: 'What data we collect', content: (
            <div className="space-y-3">
              <p>We collect contact information, campaign registration details, payment metadata, and any voluntary materials submitted as part of the candidate onboarding flow.</p>
            </div>
          ) },
          { title: 'How we use your data', content: (
            <div className="space-y-3">
              <p>Data is used to verify candidate identity, manage subscriptions, surface campaign pages, and communicate securely with voters and campaign teams.</p>
            </div>
          ) },
          { title: 'Your rights', content: (
            <div className="space-y-3">
              <p>Users can request access, correction, or deletion of their data, and can withdraw consent through the consent self-service portal.</p>
            </div>
          ) },
        ]} /> },
      { path: 'legal/dpdp', element: <StaticPublicPage title="DPDP Policy" description="Understand NetaWin's compliance with India DPDP requirements for campaign data and consent." sections={[
          { title: 'DPDP compliance principles', content: (
            <div className="space-y-3">
              <p>NetaWin follows transparency, purpose limitation, data minimization, and user consent principles under DPDP for campaign operations.</p>
            </div>
          ) },
          { title: 'Consent categories', content: (
            <div className="space-y-3">
              <p>Consent is collected for campaign communications, voter engagement, analytics, and support interactions. Sensitive processing is handled with explicit user permission.</p>
            </div>
          ) },
          { title: 'How to manage consent', content: (
            <div className="space-y-3">
              <p>Visit the consent self-service portal to review or withdraw consent and submit data subject requests.</p>
            </div>
          ) },
        ]} /> },
      { path: 'legal/cookie-policy', element: <StaticPublicPage title="Cookie Policy" description="Review the cookies used by NetaWin's public portal and how they support campaign experiences." sections={[
          { title: 'Cookies we use', content: (
            <div className="space-y-3">
              <p>NetaWin uses essential cookies for authentication and session handling, analytics cookies for usage insights, and functional cookies for saved preferences.</p>
            </div>
          ) },
          { title: 'Managing cookies', content: (
            <div className="space-y-3">
              <p>You can manage cookies through your browser settings or decline non-essential cookies while still using key public portal features.</p>
            </div>
          ) },
        ]} /> },
      { path: 'consent', element: <ConsentPage /> },
      { path: 'consent/self-service', element: <ConsentSelfServicePage /> },
      { path: 'compliance', element: <CompliancePage /> },
      { path: 'compliance/dpdp', element: <StaticPublicPage title="DPDP Compliance" description="Details on NetaWin DPDP compliance and data privacy controls." sections={[
          { title: 'Privacy-by-design', content: (
            <div className="space-y-3">
              <p>NetaWin integrates DPDP safeguards into registration, consent collection, and campaign analytics workflows.</p>
            </div>
          ) },
          { title: 'User controls', content: (
            <div className="space-y-3">
              <p>Users can access consent management and data subject requests through the public portal and support channels.</p>
            </div>
          ) },
        ]} /> },
      { path: 'compliance/privacy', element: <StaticPublicPage title="Privacy Compliance" description="How NetaWin meets privacy requirements for campaign operations." sections={[
          { title: 'Data protection', content: (
            <div className="space-y-3">
              <p>We protect personal data with strong access controls, encryption, and retention policies aligned to campaign compliance requirements.</p>
            </div>
          ) },
          { title: 'Privacy requests', content: (
            <div className="space-y-3">
              <p>Submit data access or deletion requests via the consent self-service portal or through our support team.</p>
            </div>
          ) },
        ]} /> },
      { path: 'compliance/anti-fraud', element: <StaticPublicPage title="Anti-Fraud" description="Anti-fraud controls for pay-before-profile and public registration." sections={[
          { title: 'Secure registration', content: (
            <div className="space-y-3">
              <p>NetaWin uses payment validation, candidate registration controls, and identity checks to stop fraudulent candidate registrations.</p>
            </div>
          ) },
          { title: 'Campaign trust', content: (
            <div className="space-y-3">
              <p>Public grievance reporting, consent withdrawal, and support channels are available to help enforce trust and transparency.</p>
            </div>
          ) },
        ]} /> },
      { path: 'compliance/kyc', element: <StaticPublicPage title="KYC" description="Campaign KYC workflows and verification status support." sections={[
          { title: 'Verification process', content: (
            <div className="space-y-3">
              <p>After payment, candidates complete KYC with identity documentation and selfie verification to activate their public profile.</p>
            </div>
          ) },
          { title: 'Protecting voters', content: (
            <div className="space-y-3">
              <p>KYC ensures campaign actors are verified and reduces the risk of impersonation or unlawful political outreach.</p>
            </div>
          ) },
        ]} /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'register/verify', element: <RegisterPage /> },
      { path: 'register/plan', element: <RegisterPage /> },
      { path: 'register/checkout', element: <RegisterPage /> },
      { path: 'register/kyc', element: <RegisterPage /> },
      { path: 'register/success', element: <RegistrationSuccessPage /> },
      {
        path: 'candidate/:slug',
        element: <CandidatePublicPage />,
        children: [
          { path: 'press-kit', element: <CandidatePressKitPage /> },
          { path: 'events', element: <CandidateEventsPage /> },
          { path: 'grievance', element: <CandidateGrievancePage /> },
          { path: 'consent', element: <CandidateConsentPage /> },
          { path: 'media', element: <CandidateGalleryPage /> },
          { path: 'volunteer', element: <CandidateVolunteerPage /> },
          { path: 'qr', element: <CandidateQRCodePage /> },
        ],
      },
      { path: 'campaigns/:id', element: <PublicContentPage title="Campaign" description="Public campaign detail page for voters and supporters." /> },
      { path: 'press-releases', element: <PublicContentPage title="Press Releases" description="Latest public announcements and campaign news." /> },
      { path: 'events', element: <PublicContentPage title="Events" description="Campaign events, rallies, and public meetups." /> },
      { path: 'events/:id', element: <PublicContentPage title="Event Details" description="Event-specific information and public attendee guidance." /> },
      { path: 'booth-history', element: <PublicContentPage title="Booth History" description="Review historical campaign booth coverage and voter mobilization reports." /> },
      {
        path: 'auth',
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
          { path: 'forgot-password', element: <ForgotPasswordPage /> },
          { path: 'reset-password', element: <ResetPasswordPage /> },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },

  // Protected Dashboard Routes
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },

      // Campaigns
      {
        path: 'campaigns',
        children: [
          { index: true, element: <CampaignsPage /> },
          { path: 'new', element: <CreateCampaignPage /> },
          { path: ':id', element: <CampaignDetailPage /> },
        ],
      },

      // Voters
      { path: 'voters', element: <VotersPage /> },

      // Content & AI
      {
        path: 'content',
        children: [
          { index: true, element: <ContentListPage /> },
          { path: 'new', element: <ContentCreatePage /> },
          { path: 'edit/:id', element: <ContentCreatePage /> },
          { path: 'approvals', element: <ContentApprovalPage /> },
        ],
      },
      { path: 'publishing', element: <PublishingPage /> },
      { path: 'agents', element: <AgentsPage /> },

      // Analytics & Geo
      { path: 'analytics', element: <AnalyticsPage /> },
      { path: 'geo', element: <GeoHeatmapPage /> },
      { path: 'election-day', element: <ElectionDayPage /> },
      { path: 'expenses', element: <ExpensePage /> },
      { path: 'press', element: <PressPage /> },
      { path: 'press/new', element: <PressFormPage /> },
      { path: 'press/:id/edit', element: <PressFormPage /> },

      // Billing
      {
        path: 'billing',
        children: [
          { index: true, element: <BillingPage /> },
          { path: 'plans', element: <PlanSelectionPage /> },
          { path: 'history', element: <BillingHistoryPage /> },
        ],
      },

      // Settings
      {
        path: 'settings',
        children: [
          { index: true, element: <SettingsPage /> },
          { path: 'team', element: <TeamSettingsPage /> },
        ],
      },

      // Notifications
      { path: 'notifications', element: <NotificationsPage /> },

      // Admin — SUPER_ADMIN only
      {
        path: 'admin',
        element: (
          <ProtectedRoute requiredRole={'SUPER_ADMIN'}>
            <Outlet />
          </ProtectedRoute>
        ),
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'candidates', element: <CandidateListPage /> },
          { path: 'kyc', element: <KycManagementPage /> },
          { path: 'moderation', element: <ModerationQueuePage /> },
          { path: 'feature-flags', element: <FeatureFlagsPage /> },
          { path: 'plan-features', element: <ManagePlanFeaturesPage /> },
          { path: 'plans', element: <Navigate to="plan-features" replace /> },
        ],
      },
    ],
  },
]);

