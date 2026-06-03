import {
  PrismaClient,
  UserRole,
  ElectionType,
  AgentLevel,
  VoterSupport,
  ConsentType,
  ConsentMethod,
  GeoLevel,
  OppTier,
  WatchPriority,
  KycStatus,
  CampaignStatus,
  PublishChannel,
  CalendarEventType,
  SubscriptionStatus,
  PlanTier,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// ── Helpers ──────────────────────────────────────────────────────────────────

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

const DEFAULT_USER_PASSWORDS: Record<string, string> = {
  'admin@netawin.com': 'Admin123!',
  'ramesh@jspup.in': 'Ramesh123!',
  'sunita@barabanki.in': 'Sunita123!',
  'rahul@sharma.com': 'Rahul123!',
  'priya.manager@jspup.in': 'Priya123!',
  'vijay.agent@jspup.in': 'Vijay123!',
};

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

async function main() {
  console.log('🌱 Starting database seeding...');

  try {
    // ── 1. System Level Setup ────────────────────────────────────────────────

    // Create Global Party
    const party = await prisma.party.upsert({
      where: { slug: 'jsp-up' },
      update: {},
      create: {
        name: 'Jan Shakti Party',
        slug: 'jsp-up',
        primaryColor: '#FF5733',
        isActive: true,
      },
    });
    console.log(`  ✓ Party: ${party.name}`);

    // Create System Admin User (SUPER_ADMIN)
    const superAdminUser = await prisma.user.upsert({
      where: { email: 'admin@netawin.com' },
      update: {},
      create: {
        email: 'admin@netawin.com',
        fullName: 'Platform Admin',
        passwordHash: await hashPassword(DEFAULT_USER_PASSWORDS['admin@netawin.com']),
        role: UserRole.SUPER_ADMIN,
        isActive: true,
      },
    });
    console.log(`  ✓ Admin User: ${superAdminUser.fullName}`);

    // ── 2. Geo Hierarchy ─────────────────────────────────────────────────────

    const geoUP = await prisma.geoNode.upsert({
      where: { id: 'geo-state-up-00000000' },
      update: {},
      create: {
        id: 'geo-state-up-00000000',
        level: GeoLevel.STATE,
        name: 'Uttar Pradesh',
        estimatedVoters: 152000000,
      },
    });

    const geoLucknow = await prisma.geoNode.upsert({
      where: { id: 'geo-dist-lucknow-000000' },
      update: {},
      create: {
        id: 'geo-dist-lucknow-000000',
        parentId: geoUP.id,
        level: GeoLevel.DISTRICT,
        name: 'Lucknow',
        estimatedVoters: 3200000,
      },
    });

    const geoLucknowWest = await prisma.geoNode.upsert({
      where: { id: 'geo-const-lknw-west-0000' },
      update: {},
      create: {
        id: 'geo-const-lknw-west-0000',
        parentId: geoLucknow.id,
        level: GeoLevel.CONSTITUENCY,
        name: 'Lucknow West',
        estimatedVoters: 245000,
        centroidLat: 26.85,
        centroidLng: 80.91,
      },
    });

    const geoBooth201 = await prisma.geoNode.upsert({
      where: { id: 'geo-booth-201-00000000' },
      update: {},
      create: {
        id: 'geo-booth-201-00000000',
        parentId: geoLucknowWest.id,
        level: GeoLevel.BOOTH,
        name: 'Booth 201 - Hazratganj',
        boothNumber: '201',
        address: 'Primary School, Hazratganj, Lucknow',
        estimatedVoters: 1100,
        centroidLat: 26.8553,
        centroidLng: 80.9091,
      },
    });

    const geoBooth202 = await prisma.geoNode.upsert({
      where: { id: 'geo-booth-202-00000000' },
      update: {},
      create: {
        id: 'geo-booth-202-00000000',
        parentId: geoLucknowWest.id,
        level: GeoLevel.BOOTH,
        name: 'Booth 202 - Aminabad',
        boothNumber: '202',
        address: 'Govt Inter College, Aminabad, Lucknow',
        estimatedVoters: 980,
        centroidLat: 26.8601,
        centroidLng: 80.9156,
      },
    });

    console.log(
      `  ✓ GeoNodes: ${geoUP.name} → ${geoLucknow.name} → ${geoLucknowWest.name}`,
    );

    // ── 3. Candidates ────────────────────────────────────────────────────────

    // Vidhan Sabha Candidate (Ramesh Kumar)
    const candidateVS = await prisma.candidate.upsert({
      where: { slug: 'ramesh-kumar-lucknow-west' },
      update: {},
      create: {
        name: 'Ramesh Kumar Gupta',
        slug: 'ramesh-kumar-lucknow-west',
        electionType: ElectionType.VIDHAN_SABHA,
        constituency: 'Lucknow West',
        state: 'Uttar Pradesh',
        district: 'Lucknow',
        partyId: party.id,
        isActive: true,
      },
    });

    // Gram Panchayat Candidate (Sunita Devi)
    const candidateGP = await prisma.candidate.upsert({
      where: { slug: 'sunita-devi-gram-sabha' },
      update: {},
      create: {
        name: 'Sunita Devi',
        slug: 'sunita-devi-gram-sabha',
        electionType: ElectionType.GRAM_PANCHAYAT,
        constituency: 'Barabanki Gram Sabha',
        state: 'Uttar Pradesh',
        district: 'Barabanki',
        partyId: party.id,
        isActive: true,
      },
    });

    // Lok Sabha Candidate (Rahul Sharma)
    const candidateLS = await prisma.candidate.upsert({
      where: { slug: 'rahul-sharma-ls' },
      update: {},
      create: {
        name: 'Rahul Sharma',
        slug: 'rahul-sharma-ls',
        constituency: 'South Delhi',
        state: 'Delhi',
        electionType: ElectionType.LOK_SABHA,
        isActive: true,
      },
    });

    // Sample Candidate (for testing)
    const sampleCandidate = await prisma.candidate.upsert({
      where: { slug: 'sample-candidate' },
      update: {},
      create: {
        name: 'Sample Candidate',
        slug: 'sample-candidate',
        electionType: ElectionType.VIDHAN_SABHA,
        constituency: 'Sample Constituency',
        state: 'Uttar Pradesh',
        district: 'Lucknow',
        partyId: party.id,
        isActive: true,
        bio: 'This is a sample candidate for testing the public portal features.',
        manifesto: 'Our vision is to build a better tomorrow through transparent governance and community engagement.',
        photoUrl: 'https://via.placeholder.com/200',
        primaryColor: '#3B82F6',
        secondaryColor: '#1E40AF',
      },
    });

    console.log(
      `  ✓ Candidates: ${candidateVS.name}, ${candidateGP.name}, ${candidateLS.name}, ${sampleCandidate.name}`,
    );

    // Update geo nodes with candidate IDs
    await prisma.geoNode.updateMany({
      where: { id: { in: [geoUP.id, geoLucknow.id, geoLucknowWest.id, geoBooth201.id, geoBooth202.id] } },
      data: { candidateId: candidateVS.id },
    });

    // ── 4. Users ─────────────────────────────────────────────────────────────

    // Vidhan Sabha Candidate User
    const userVS = await prisma.user.upsert({
      where: { email: 'ramesh@jspup.in' },
      update: {},
      create: {
        email: 'ramesh@jspup.in',
        fullName: 'Ramesh Kumar Gupta',
        passwordHash: await hashPassword(DEFAULT_USER_PASSWORDS['ramesh@jspup.in']),
        role: UserRole.CANDIDATE,
        candidateId: candidateVS.id,
        isActive: true,
      },
    });

    // Gram Panchayat Candidate User
    const userGP = await prisma.user.upsert({
      where: { email: 'sunita@barabanki.in' },
      update: {},
      create: {
        email: 'sunita@barabanki.in',
        fullName: 'Sunita Devi',
        passwordHash: await hashPassword(DEFAULT_USER_PASSWORDS['sunita@barabanki.in']),
        role: UserRole.CANDIDATE,
        candidateId: candidateGP.id,
        isActive: true,
      },
    });

    // Lok Sabha Candidate User
    const userLS = await prisma.user.upsert({
      where: { email: 'rahul@sharma.com' },
      update: {},
      create: {
        email: 'rahul@sharma.com',
        fullName: 'Rahul Sharma',
        passwordHash: await hashPassword(DEFAULT_USER_PASSWORDS['rahul@sharma.com']),
        role: UserRole.CANDIDATE,
        candidateId: candidateLS.id,
        isActive: true,
      },
    });

    // Campaign Manager User (Vidhan Sabha)
    const userManager = await prisma.user.upsert({
      where: { email: 'priya.manager@jspup.in' },
      update: {},
      create: {
        email: 'priya.manager@jspup.in',
        fullName: 'Priya Sharma',
        passwordHash: await hashPassword(DEFAULT_USER_PASSWORDS['priya.manager@jspup.in']),
        role: UserRole.CAMPAIGN_MANAGER,
        candidateId: candidateVS.id,
        isActive: true,
      },
    });

    // Field Agent User (Vidhan Sabha)
    const userAgent = await prisma.user.upsert({
      where: { email: 'vijay.agent@jspup.in' },
      update: {},
      create: {
        email: 'vijay.agent@jspup.in',
        fullName: 'Vijay Yadav',
        passwordHash: await hashPassword(DEFAULT_USER_PASSWORDS['vijay.agent@jspup.in']),
        role: UserRole.FIELD_AGENT,
        candidateId: candidateVS.id,
        isActive: true,
      },
    });

    console.log(`  ✓ Users: ${userVS.fullName}, ${userGP.fullName}, ${userManager.fullName}`);

    // ── 4A. Billing Plans ────────────────────────────────────────────────────

    // Define plan features
    const features = await Promise.all([
      prisma.planFeature.upsert({
        where: { id: 'feat-candidates' },
        update: {},
        create: {
          id: 'feat-candidates',
          label: 'Candidates',
          category: 'Core',
          sortOrder: 1,
        },
      }),
      prisma.planFeature.upsert({
        where: { id: 'feat-agents' },
        update: {},
        create: {
          id: 'feat-agents',
          label: 'Agents',
          category: 'Field Operations',
          sortOrder: 2,
        },
      }),
      prisma.planFeature.upsert({
        where: { id: 'feat-voters' },
        update: {},
        create: {
          id: 'feat-voters',
          label: 'Voter Database',
          category: 'Voter Management',
          sortOrder: 3,
        },
      }),
      prisma.planFeature.upsert({
        where: { id: 'feat-ai-text' },
        update: {},
        create: {
          id: 'feat-ai-text',
          label: 'AI Text Credits/Month',
          category: 'AI Generation',
          sortOrder: 4,
        },
      }),
      prisma.planFeature.upsert({
        where: { id: 'feat-ai-image' },
        update: {},
        create: {
          id: 'feat-ai-image',
          label: 'AI Image Credits/Month',
          category: 'AI Generation',
          sortOrder: 5,
        },
      }),
      prisma.planFeature.upsert({
        where: { id: 'feat-channels' },
        update: {},
        create: {
          id: 'feat-channels',
          label: 'Publishing Channels',
          category: 'Publishing',
          sortOrder: 6,
        },
      }),
    ]);

    // Define plan feature values for each tier
    const planTiers = [
      { tier: 'PLAN_1', candidates: '1', agents: '25', voters: '2000', aiText: '50', aiImage: '5', channels: 'WhatsApp, SMS' },
      { tier: 'PLAN_2', candidates: '1', agents: '100', voters: '50000', aiText: '200', aiImage: '20', channels: 'WhatsApp, SMS, Facebook' },
      { tier: 'PLAN_3', candidates: '1', agents: '500', voters: '250000', aiText: '1000', aiImage: '100', channels: 'All' },
      { tier: 'PLAN_4', candidates: '2', agents: '1000', voters: '500000', aiText: '2000', aiImage: '200', channels: 'All' },
      { tier: 'PLAN_5', candidates: 'Unlimited', agents: 'Unlimited', voters: 'Unlimited', aiText: 'Unlimited', aiImage: 'Unlimited', channels: 'All' },
    ];

    for (const plan of planTiers) {
      const tierValue = plan.tier as any;
      await Promise.all([
        prisma.planFeatureValue.upsert({
          where: { featureId_planTier: { featureId: 'feat-candidates', planTier: tierValue } },
          update: { value: plan.candidates },
          create: { featureId: 'feat-candidates', planTier: tierValue, value: plan.candidates },
        }),
        prisma.planFeatureValue.upsert({
          where: { featureId_planTier: { featureId: 'feat-agents', planTier: tierValue } },
          update: { value: plan.agents },
          create: { featureId: 'feat-agents', planTier: tierValue, value: plan.agents },
        }),
        prisma.planFeatureValue.upsert({
          where: { featureId_planTier: { featureId: 'feat-voters', planTier: tierValue } },
          update: { value: plan.voters },
          create: { featureId: 'feat-voters', planTier: tierValue, value: plan.voters },
        }),
        prisma.planFeatureValue.upsert({
          where: { featureId_planTier: { featureId: 'feat-ai-text', planTier: tierValue } },
          update: { value: plan.aiText },
          create: { featureId: 'feat-ai-text', planTier: tierValue, value: plan.aiText },
        }),
        prisma.planFeatureValue.upsert({
          where: { featureId_planTier: { featureId: 'feat-ai-image', planTier: tierValue } },
          update: { value: plan.aiImage },
          create: { featureId: 'feat-ai-image', planTier: tierValue, value: plan.aiImage },
        }),
        prisma.planFeatureValue.upsert({
          where: { featureId_planTier: { featureId: 'feat-channels', planTier: tierValue } },
          update: { value: plan.channels },
          create: { featureId: 'feat-channels', planTier: tierValue, value: plan.channels },
        }),
      ]);
    }

    console.log('  ✓ Plans: PLAN_1 through PLAN_5 with feature values');

    // ── 4B. Subscription ─────────────────────────────────────────────────────

    const subscription = await prisma.subscription.upsert({
      where: { candidateId: candidateVS.id },
      update: {},
      create: {
        candidateId: candidateVS.id,
        planTier: PlanTier.PLAN_3,
        status: SubscriptionStatus.ACTIVE,
        priceMonthly: 499900,
        currency: 'INR',
        currentPeriodStart: daysAgo(30),
        currentPeriodEnd: daysAgo(-30),
        trialEndsAt: null,
      },
    });

    console.log(`  ✓ Subscription: PLAN_3 (MLA/Mayor/MLC) for ${candidateVS.name}`);

    // ── 5. Agents ────────────────────────────────────────────────────────────

    // Area Coordinator
    const agentSupervisor = await prisma.agent.create({
      data: {
        candidateId: candidateVS.id,
        name: 'Vikram Pandey',
        phone: '+919811100001',
        level: AgentLevel.AREA_COORDINATOR,
        zone: 'Hazratganj-Aminabad Zone',
        boothNumbers: ['201', '202'],
        isActive: true,
      },
    });

    // Booth Agent for Booth 201
    const agentBooth201 = await prisma.agent.create({
      data: {
        candidateId: candidateVS.id,
        name: 'Suresh Yadav',
        phone: '+919811100002',
        level: AgentLevel.BOOTH_AGENT,
        zone: 'Hazratganj',
        boothNumbers: ['201'],
        isActive: true,
      },
    });

    // Booth Agent for Booth 202
    const agentBooth202 = await prisma.agent.create({
      data: {
        candidateId: candidateVS.id,
        name: 'Kiran Singh',
        phone: '+919811100003',
        level: AgentLevel.BOOTH_AGENT,
        zone: 'Aminabad',
        boothNumbers: ['202'],
        isActive: true,
      },
    });

    // Volunteer
    const agentVolunteer = await prisma.agent.create({
      data: {
        candidateId: candidateVS.id,
        name: 'Meena Sharma',
        phone: '+919811100004',
        level: AgentLevel.VOLUNTEER,
        zone: 'Hazratganj',
        boothNumbers: ['201'],
        isActive: true,
      },
    });

    console.log(`  ✓ Agents: ${agentSupervisor.name}, ${agentBooth201.name}, ${agentBooth202.name}`);

    // ── 6. Voters ────────────────────────────────────────────────────────────

    const voter1 = await prisma.voter.upsert({
      where: { id: '00000000-0000-0000-0000-000000000501' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000501',
        candidateId: candidateVS.id,
        name: 'John Doe',
        phone: '+918888888888',
        epicId: 'ABC1234567',
        boothNumber: '201',
        supportStatus: VoterSupport.CONFIRMED_SUPPORTER,
        agentId: agentBooth201.id,
        consentGiven: true,
      },
    });

    const voter2 = await prisma.voter.upsert({
      where: { id: '00000000-0000-0000-0000-000000000502' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000502',
        candidateId: candidateVS.id,
        name: 'Sanjay Mishra',
        phone: '+919922100001',
        epicId: 'UP/01/234/567890',
        boothNumber: '202',
        supportStatus: VoterSupport.CONFIRMED_SUPPORTER,
        agentId: agentBooth202.id,
        consentGiven: true,
      },
    });

    const voter3 = await prisma.voter.upsert({
      where: { id: '00000000-0000-0000-0000-000000000503' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000503',
        candidateId: candidateVS.id,
        name: 'Rajesh Kumar',
        phone: '+919933100002',
        epicId: 'UP/01/235/567891',
        boothNumber: '201',
        supportStatus: VoterSupport.SWING,
        agentId: agentBooth201.id,
        consentGiven: false,
      },
    });

    console.log(`  ✓ Voters: ${voter1.name}, ${voter2.name}, ${voter3.name}`);

    // ── 7. Booth Historical Results ──────────────────────────────────────────

    await prisma.boothHistoricalResult.createMany({
      skipDuplicates: true,
      data: [
        {
          geoNodeId: geoBooth201.id,
          electionYear: 2022,
          electionType: 'VIDHAN_SABHA',
          totalVoters: 1050,
          turnout: 68.5,
          results: JSON.stringify([
            { party: 'JSP', candidate: 'Ramesh Kumar', votes: 420, percent: 58.3 },
            { party: 'INC', candidate: 'Anjali Singh', votes: 220, percent: 30.5 },
            { party: 'IND', candidate: 'Ram Prasad', votes: 80, percent: 11.1 },
          ]),
          winner: 'Ramesh Kumar',
          winnerParty: 'JSP',
          margin: 200,
        },
        {
          geoNodeId: geoBooth202.id,
          electionYear: 2022,
          electionType: 'VIDHAN_SABHA',
          totalVoters: 930,
          turnout: 65.2,
          results: JSON.stringify([
            { party: 'JSP', candidate: 'Ramesh Kumar', votes: 340, percent: 56.0 },
            { party: 'INC', candidate: 'Anjali Singh', votes: 210, percent: 34.5 },
            { party: 'IND', candidate: 'Ram Prasad', votes: 57, percent: 9.4 },
          ]),
          winner: 'Ramesh Kumar',
          winnerParty: 'JSP',
          margin: 130,
        },
      ],
    });

    console.log('  ✓ BoothHistoricalResults: 2022 results for booths 201, 202');

    // ── 8. Opportunity Index ─────────────────────────────────────────────────

    await prisma.opportunityIndex.createMany({
      skipDuplicates: true,
      data: [
        {
          candidateId: candidateVS.id,
          geoNodeId: geoBooth201.id,
          tier: OppTier.HOT,
          overallScore: 82.5,
          voterDensityScore: 90.0,
          historicalMarginScore: 85.0,
          competitorStrengthScore: 70.0,
          agentCoverageScore: 88.0,
          supporterRateScore: 80.0,
          recommendation: 'Deploy 2 additional booth agents; priority door-to-door this week',
          computedAt: new Date(),
        },
        {
          candidateId: candidateVS.id,
          geoNodeId: geoBooth202.id,
          tier: OppTier.WARM,
          overallScore: 64.0,
          voterDensityScore: 75.0,
          historicalMarginScore: 72.0,
          competitorStrengthScore: 55.0,
          agentCoverageScore: 60.0,
          supporterRateScore: 58.0,
          recommendation: 'Increase WhatsApp outreach; schedule one rally in Aminabad market',
          computedAt: new Date(),
        },
      ],
    });

    console.log('  ✓ OpportunityIndex: HOT (booth 201), WARM (booth 202)');

    // ── 9. Consent Records ───────────────────────────────────────────────────

    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);

    await prisma.consentRecord.createMany({
      skipDuplicates: true,
      data: [
        {
          candidateId: candidateVS.id,
          voterId: voter1.id,
          agentId: agentBooth201.id,
          consentType: ConsentType.ALL,
          method: ConsentMethod.OTP_VERIFIED,
          language: 'en',
          status: 'ACTIVE',
          recordedAt: daysAgo(14),
          expiresAt: expiryDate,
        },
        {
          candidateId: candidateVS.id,
          voterId: voter2.id,
          agentId: agentBooth202.id,
          consentType: ConsentType.WHATSAPP,
          method: ConsentMethod.OTP_VERIFIED,
          language: 'en',
          status: 'ACTIVE',
          recordedAt: daysAgo(7),
          expiresAt: expiryDate,
        },
      ],
    });

    console.log('  ✓ ConsentRecords: 2 records created');

    // ── 10. Voter Survey Responses ───────────────────────────────────────────

    await prisma.voterSurveyResponse.createMany({
      skipDuplicates: true,
      data: [
        {
          candidateId: candidateVS.id,
          voterId: voter1.id,
          agentId: agentBooth201.id,
          answers: {
            topIssue: 'Water Supply',
            willVote: 'YES',
          },
          recordedAt: daysAgo(7),
        },
        {
          candidateId: candidateVS.id,
          voterId: voter2.id,
          agentId: agentBooth202.id,
          answers: {
            topIssue: 'Electricity',
            willVote: 'MAYBE',
          },
          recordedAt: daysAgo(5),
        },
      ],
    });

    console.log('  ✓ VoterSurveyResponses: 2 responses recorded');

    // ── 11. Area Watch ───────────────────────────────────────────────────────

    await prisma.areaWatch.createMany({
      skipDuplicates: true,
      data: [
        {
          candidateId: candidateVS.id,
          geoNodeIds: [geoBooth201.id],
          priority: WatchPriority.PRIMARY,
        },
        {
          candidateId: candidateVS.id,
          geoNodeIds: [geoBooth202.id],
          priority: WatchPriority.SECONDARY,
        },
      ],
    });

    console.log('  ✓ AreaWatch: 2 areas being monitored');

    // ── 12. Campaign & Content ───────────────────────────────────────────────

    const campaign = await prisma.campaign.upsert({
      where: { id: '00000000-0000-0000-0000-000000000101' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000101',
        candidateId: candidateVS.id,
        title: '2026 Vidhan Sabha Election Campaign - Lucknow West',
        description: 'Official campaign for Ramesh Kumar Gupta in Lucknow West constituency',
        status: CampaignStatus.ACTIVE,
        startDate: daysAgo(-5),
        endDate: daysAgo(-60),
        budget: 500000,
      },
    });

    console.log(`  ✓ Campaign: ${campaign.title}`);

    // ── 13. Content Templates ────────────────────────────────────────────────

    const contentTemplate = await prisma.contentTemplate.upsert({
      where: { id: '00000000-0000-0000-0000-000000000201' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000201',
        candidateId: candidateVS.id,
        name: 'Weekly Update Template',
        type: 'TEXT',
        body: 'Join us for {event_name} on {event_date}. Support {candidate_name} for development!',
        variables: { event_name: '', event_date: '', candidate_name: candidateVS.name },
      },
    });

    console.log('  ✓ ContentTemplate: Weekly Update');

    // ── 14. Channel Configuration ────────────────────────────────────────────

    const whatsappChannel = await prisma.channelConfig.upsert({
      where: { id: '00000000-0000-0000-0000-000000000301' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000301',
        candidateId: candidateVS.id,
        channel: PublishChannel.WHATSAPP,
        accessToken: 'token_whatsapp_xxx',
        accountId: '+919876543210',
        accountName: 'Ramesh Campaign',
        isActive: true,
      },
    });

    const facebookChannel = await prisma.channelConfig.upsert({
      where: { id: '00000000-0000-0000-0000-000000000302' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000302',
        candidateId: candidateVS.id,
        channel: PublishChannel.FACEBOOK,
        accessToken: 'fb_token_xxx',
        accountId: 'fb-page-123',
        accountName: 'Ramesh Kumar Official',
        isActive: true,
      },
    });

    console.log('  ✓ ChannelConfig: WhatsApp, Facebook');

    // ── 15. Calendar Events ──────────────────────────────────────────────────

    await prisma.calendarEvent.createMany({
      skipDuplicates: true,
      data: [
        {
          candidateId: candidateVS.id,
          title: 'Campaign Kickoff Rally',
          type: CalendarEventType.RALLY,
          description: 'Official campaign launch in Hazratganj',
          date: daysAgo(-7),
          endDate: daysAgo(-6),
          venue: 'Hazratganj Market, Lucknow',
        },
        {
          candidateId: candidateVS.id,
          title: 'Door-to-Door Campaign Week 1',
          type: CalendarEventType.DOOR_TO_DOOR,
          description: 'Visit booths 201-210',
          date: daysAgo(-14),
          endDate: daysAgo(-8),
          venue: 'Lucknow West Constituency',
        },
      ],
    });

    console.log('  ✓ CalendarEvents: Rally, Door-to-door campaign');

    // ── 16. Notification Preferences ─────────────────────────────────────────

    const notifPref = await prisma.notificationPreference.upsert({
      where: { userId: userVS.id },
      update: {},
      create: {
        userId: userVS.id,
        emailEnabled: true,
        emailTypes: ['PUBLISH_SUCCESS', 'PUBLISH_FAILED', 'SYSTEM'],
        pushEnabled: true,
        pushTypes: ['ALL'],
        whatsappEnabled: false,
      },
    });

    console.log('  ✓ NotificationPreference: Default settings for candidate');

    console.log('\n✅ Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
