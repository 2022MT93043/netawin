/**
 * NetaWin — PostgreSQL Row-Level Security Setup
 *
 * Idempotent — safe to re-run on every deploy.
 * Run AFTER `prisma migrate deploy`.
 *
 * Usage: npx tsx prisma/rls-setup.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Tables that are scoped per-candidate via RLS
const rlsTables = [
  'users',
  'campaigns',
  'calendar_events',
  'content_templates',
  'contents',
  'content_approvals',
  'publish_jobs',
  'channel_configs',
  'broadcast_lists',
  'agents',
  'agent_tasks',
  'voters',
  'voter_survey_responses',
  'consent_records',
  'micro_zones',
  'opportunity_indexes',
  'subscriptions',
  'invoices',
  'add_ons',
  'ai_credit_logs',
  'notifications',
  'candidate_documents',
  'audit_logs',
];

async function main() {
  console.log('🔐 Applying Row-Level Security policies...\n');

  for (const table of rlsTables) {
    // Enable RLS
    await prisma.$executeRawUnsafe(`ALTER TABLE "${table}" ENABLE ROW LEVEL SECURITY`);

    // Drop existing policy (idempotent)
    await prisma.$executeRawUnsafe(
      `DROP POLICY IF EXISTS candidate_isolation ON "${table}"`,
    );

    // Create isolation policy
    await prisma.$executeRawUnsafe(`
      CREATE POLICY candidate_isolation ON "${table}"
        USING (
          candidate_id = current_setting('app.current_candidate_id', true)::uuid
          OR current_setting('app.bypass_rls', true) = 'on'
        )
    `);

    // SUPER_ADMIN bypass via service_role
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "${table}" FORCE ROW LEVEL SECURITY
    `);

    console.log(`  ✓ ${table}`);
  }

  // Create the bypass function for service_role / SUPER_ADMIN
  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_proc WHERE proname = 'bypass_rls'
      ) THEN
        CREATE OR REPLACE FUNCTION bypass_rls()
        RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS
        $func$
        BEGIN
          PERFORM set_config('app.bypass_rls', 'on', true);
        END;
        $func$;
      END IF;
    END;
    $$;
  `);

  console.log('\n✅ RLS setup complete.');
  console.log('   All candidate-scoped tables now enforce isolation.');
  console.log('   Set app.current_candidate_id per request via setRlsContext().');
}

main()
  .catch((err) => {
    console.error('❌ RLS setup failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
