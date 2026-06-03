import { Worker } from 'bullmq';
import PDFDocument from 'pdfkit';
import { PassThrough } from 'node:stream';
import { getWorkerConnection } from './queues';
import { prisma } from '../config/database';
import { supabaseAdmin } from '../config/supabase';
import { logger } from '../utils/logger';

// ── PDF helpers ───────────────────────────────────────────────────────────────

async function renderPdfToBuffer(render: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  const pass = new PassThrough();
  const chunks: Buffer[] = [];
  doc.pipe(pass);
  pass.on('data', (c: Buffer) => chunks.push(c));
  render(doc);
  doc.end();
  await new Promise<void>((resolve, reject) => {
    pass.on('end', resolve);
    pass.on('error', reject);
  });
  return Buffer.concat(chunks);
}

async function uploadPdf(buffer: Buffer, path: string): Promise<string> {
  const { error } = await supabaseAdmin.storage
    .from('netawin-media')
    .upload(path, buffer, { contentType: 'application/pdf', upsert: true });
  if (error) throw new Error(`PDF upload failed: ${error.message}`);
  const { data } = supabaseAdmin.storage.from('netawin-media').getPublicUrl(path);
  return data.publicUrl;
}

// ── Job handlers ──────────────────────────────────────────────────────────────

async function handleCampaignReport(data: { candidateId: string; requestedBy: string }) {
  const { candidateId } = data;
  const [candidate, voterCount, agentCount, contentCount, taskStats] = await Promise.all([
    prisma.candidate.findUnique({
      where: { id: candidateId },
      select: { name: true, state: true, constituency: true },
    }),
    prisma.voter.count({ where: { candidateId, deletedAt: null } }),
    prisma.agent.count({ where: { candidateId, isActive: true } }),
    prisma.content.count({ where: { candidateId, deletedAt: null } }),
    prisma.agentTask.groupBy({ by: ['status'], where: { candidateId }, _count: true }),
  ]);

  const now = new Date();
  const buffer = await renderPdfToBuffer((doc) => {
    doc
      .fontSize(22).font('Helvetica-Bold').text('Campaign Report', { align: 'center' })
      .moveDown(0.5)
      .fontSize(12).font('Helvetica')
      .text(`Candidate: ${candidate?.name ?? candidateId}`, { align: 'center' })
      .text(`Constituency: ${candidate?.constituency ?? ''}, ${candidate?.state ?? ''}`, { align: 'center' })
      .text(`Generated: ${now.toLocaleDateString('en-IN')}`, { align: 'center' })
      .moveDown(1)
      .fontSize(14).font('Helvetica-Bold').text('Summary').moveDown(0.5)
      .fontSize(12).font('Helvetica')
      .text(`Total Voters: ${voterCount}`)
      .text(`Active Agents: ${agentCount}`)
      .text(`Content Pieces: ${contentCount}`)
      .moveDown(0.5)
      .fontSize(14).font('Helvetica-Bold').text('Task Status').moveDown(0.5)
      .fontSize(12).font('Helvetica');
    for (const t of taskStats) doc.text(`${t.status}: ${t._count}`);
  });

  const url = await uploadPdf(buffer, `${candidateId}/reports/campaign-${now.getTime()}.pdf`);
  logger.info({ candidateId, url }, '[reports-worker] campaign report done');
  return { reportUrl: url, generatedAt: now };
}

async function handleVoterSlipPdf(data: { candidateId: string; boothId: string; requestedBy: string }) {
  const { candidateId, boothId } = data;

  const booth = await prisma.geoNode.findUnique({
    where: { id: boothId },
    select: { boothNumber: true, name: true },
  });

  const voters = await prisma.voter.findMany({
    where: { candidateId, boothNumber: booth?.boothNumber ?? boothId, deletedAt: null },
    select: { id: true, name: true, epicId: true, address: true },
    orderBy: { name: 'asc' },
  });

  const now = new Date();
  const buffer = await renderPdfToBuffer((doc) => {
    doc.fontSize(18).font('Helvetica-Bold')
      .text(`Voter Slips — Booth ${booth?.boothNumber ?? boothId}`, { align: 'center' })
      .moveDown(0.5)
      .fontSize(10).font('Helvetica')
      .text(`${booth?.name ?? ''}  |  Voters: ${voters.length}`, { align: 'center' })
      .moveDown(1);

    for (const voter of voters) {
      doc.fontSize(11).font('Helvetica-Bold').text(voter.name)
        .fontSize(10).font('Helvetica')
        .text(`EPIC: ${voter.epicId ?? '-'}`)
        .text(`Address: ${voter.address ?? '-'}`)
        .moveDown(0.5);
    }
  });

  const url = await uploadPdf(buffer, `${candidateId}/slips/booth-${boothId}-${now.getTime()}.pdf`);
  logger.info({ candidateId, boothId, voters: voters.length, url }, '[reports-worker] voter slips done');
  return { reportUrl: url, voterCount: voters.length, generatedAt: now };
}

async function handleForm26A(data: { candidateId: string; requestedBy: string }) {
  const { candidateId } = data;

  const [candidate, expenses] = await Promise.all([
    prisma.candidate.findUnique({
      where: { id: candidateId },
      select: { name: true, constituency: true, state: true, electionType: true },
    }),
    prisma.expenseLedger.findMany({
      where: { candidateId },
      orderBy: [{ category: 'asc' }, { date: 'asc' }],
    }),
  ]);

  // Totals by category
  const byCategory = expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {});
  const total = Object.values(byCategory).reduce((s, v) => s + v, 0);

  const now = new Date();
  const buffer = await renderPdfToBuffer((doc) => {
    doc.fontSize(18).font('Helvetica-Bold')
      .text('ECI Form 26A — Election Expenditure Statement', { align: 'center' })
      .moveDown(0.5)
      .fontSize(11).font('Helvetica')
      .text(`Candidate: ${candidate?.name ?? candidateId}`, { align: 'center' })
      .text(`Constituency: ${candidate?.constituency ?? ''}, ${candidate?.state ?? ''}`, { align: 'center' })
      .text(`Election Type: ${candidate?.electionType ?? ''}`, { align: 'center' })
      .text(`Generated: ${now.toLocaleDateString('en-IN')}`, { align: 'center' })
      .moveDown(1)
      .fontSize(13).font('Helvetica-Bold').text('Category-wise Summary').moveDown(0.5);

    for (const [cat, amt] of Object.entries(byCategory)) {
      doc.fontSize(11).font('Helvetica').text(`${cat.padEnd(25)} ₹${amt.toLocaleString('en-IN')}`);
    }

    doc.moveDown(0.5)
      .fontSize(12).font('Helvetica-Bold')
      .text(`TOTAL:  ₹${total.toLocaleString('en-IN')}`)
      .moveDown(1)
      .fontSize(13).font('Helvetica-Bold').text('Line-Item Detail').moveDown(0.5);

    for (const e of expenses) {
      doc.fontSize(10).font('Helvetica')
        .text(`${e.date.toLocaleDateString('en-IN')}  ${e.category}  ${e.vendor}  ₹${e.amount.toLocaleString('en-IN')}`);
    }
  });

  const url = await uploadPdf(buffer, `${candidateId}/form26a/form26a-${now.getTime()}.pdf`);
  logger.info({ candidateId, expenses: expenses.length, total, url }, '[reports-worker] form26a done');
  return { reportUrl: url, total, generatedAt: now };
}

// ── Worker bootstrap ──────────────────────────────────────────────────────────

export function startReportsWorker(): Worker | null {
  const conn = getWorkerConnection();
  if (!conn) {
    logger.info('[reports-worker] disabled — REDIS_URL not set');
    return null;
  }

  const worker = new Worker(
    'reports',
    async (job) => {
      switch (job.name) {
        case 'campaign-report-pdf':
        case 'generate-report':
          return handleCampaignReport(job.data as Parameters<typeof handleCampaignReport>[0]);
        case 'voter-slip-pdf':
          return handleVoterSlipPdf(job.data as Parameters<typeof handleVoterSlipPdf>[0]);
        case 'form26a-draft':
        case 'generate-form26a':
          return handleForm26A(job.data as Parameters<typeof handleForm26A>[0]);
        default:
          logger.warn({ jobName: job.name }, '[reports-worker] unknown job type');
          throw new Error(`Unknown reports worker job type: ${job.name}`);
      }
    },
    { connection: conn, concurrency: 2 },
  );

  worker.on('completed', (job) => logger.info({ jobId: job.id, name: job.name }, '[reports-worker] done'));
  worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err }, '[reports-worker] failed'));
  worker.on('error', (err) => logger.error({ err }, '[reports-worker] error'));

  logger.info('[reports-worker] started');
  return worker;
}
