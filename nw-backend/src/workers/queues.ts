import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import { env } from '../config/env';
import { logger } from '../utils/logger';

// Standard retry config: 3 attempts, exponential backoff starting at 5 s
const DEFAULT_JOB_OPTIONS = {
  attempts: 3,
  backoff: { type: 'exponential' as const, delay: 5_000 },
  removeOnComplete: { count: 200 },
  removeOnFail: { count: 500 },
};

let _connection: IORedis | null = null;

export function getWorkerConnection(): IORedis | null {
  if (!env.REDIS_URL) return null;
  if (!_connection) {
    _connection = new IORedis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
    _connection.on('error', (err) => logger.error({ err }, '[redis] Worker connection error'));
  }
  return _connection;
}

function makeQueue(name: string): Queue | null {
  const conn = getWorkerConnection();
  if (!conn) return null;
  return new Queue(name, { connection: conn, defaultJobOptions: DEFAULT_JOB_OPTIONS });
}

// ── Queue singletons ─────────────────────────────────────────────────────────

let _publishQueue: Queue | null = null;
let _reportsQueue: Queue | null = null;
let _analyticsQueue: Queue | null = null;
let _notificationsQueue: Queue | null = null;
let _dataRetentionQueue: Queue | null = null;
let _opportunityQueue: Queue | null = null;
let _kycWebhookQueue: Queue | null = null;
let _broadcastQueue: Queue | null = null;
let _exportQueue: Queue | null = null;
let _aiJobsQueue: Queue | null = null;
let _voterImportQueue: Queue | null = null;

export function getPublishQueue(): Queue | null {
  if (!_publishQueue) _publishQueue = makeQueue('publish-jobs');
  return _publishQueue;
}

export function getReportsQueue(): Queue | null {
  if (!_reportsQueue) _reportsQueue = makeQueue('reports');
  return _reportsQueue;
}

export function getAnalyticsQueue(): Queue | null {
  if (!_analyticsQueue) _analyticsQueue = makeQueue('analytics-ingest');
  return _analyticsQueue;
}

export function getNotificationsQueue(): Queue | null {
  if (!_notificationsQueue) _notificationsQueue = makeQueue('notifications');
  return _notificationsQueue;
}

export function getDataRetentionQueue(): Queue | null {
  if (!_dataRetentionQueue) _dataRetentionQueue = makeQueue('data-retention');
  return _dataRetentionQueue;
}

export function getOpportunityQueue(): Queue | null {
  if (!_opportunityQueue) _opportunityQueue = makeQueue('opportunity-compute');
  return _opportunityQueue;
}

export function getKycWebhookQueue(): Queue | null {
  if (!_kycWebhookQueue) _kycWebhookQueue = makeQueue('kyc-webhook');
  return _kycWebhookQueue;
}

export function getBroadcastQueue(): Queue | null {
  if (!_broadcastQueue) _broadcastQueue = makeQueue('broadcast');
  return _broadcastQueue;
}

export function getExportQueue(): Queue | null {
  if (!_exportQueue) _exportQueue = makeQueue('export-jobs');
  return _exportQueue;
}

export function getAiJobsQueue(): Queue | null {
  if (!_aiJobsQueue) _aiJobsQueue = makeQueue('ai-jobs');
  return _aiJobsQueue;
}

export function getVoterImportQueue(): Queue | null {
  if (!_voterImportQueue) _voterImportQueue = makeQueue('voter-import');
  return _voterImportQueue;
}

export async function closeWorkerConnections(): Promise<void> {
  await Promise.all([
    _publishQueue?.close(),
    _reportsQueue?.close(),
    _analyticsQueue?.close(),
    _notificationsQueue?.close(),
    _dataRetentionQueue?.close(),
    _opportunityQueue?.close(),
    _kycWebhookQueue?.close(),
    _broadcastQueue?.close(),
    _exportQueue?.close(),
    _aiJobsQueue?.close(),
    _voterImportQueue?.close(),
  ]);
  _connection?.disconnect();
}
