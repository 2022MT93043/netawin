import { Worker } from 'bullmq';
import { createReadStream, unlinkSync } from 'fs';
import Papa from 'papaparse';
import { logger } from '../utils/logger';
import { socketService } from '../services/socket.service';
import { NotificationService } from '../modules/notification/notification.service';
import { prisma } from '../config/database';
import { getWorkerConnection } from './queues';
import { VoterImportJobData } from '../types/bullmq';
import { validateVoterImportRow } from '../validation/voter.validation';

const BATCH_SIZE = 500;

let _voterImportWorker: Worker | null = null;

export function startVoterImportWorker(): Worker | null {
  const conn = getWorkerConnection();
  if (!conn) {
    logger.warn('Redis connection not available; voter import worker disabled');
    return null;
  }

  _voterImportWorker = new Worker(
    'voter-import',
    async (job) => {
      const { candidateId, filePath, userId } = job.data as VoterImportJobData;
      logger.info(`Starting voter import job ${job.id} for candidate ${candidateId} from ${filePath}`);

      let processed = 0;
      let created = 0;
      let skipped = 0;
      const errors: { row: number; reason: string }[] = [];
      const votersToCreate: any[] = [];

      try {
        await new Promise<void>((resolve, reject) => {
          const fileStream = createReadStream(filePath);

          Papa.parse(fileStream, {
            header: true,
            skipEmptyLines: true,
            transformHeader: (header) => header.trim().toLowerCase().replace(/[^a-z0-9]/g, ''),
            step: async (rowResult, parser) => {
              processed++;
              const rowData = rowResult.data as Record<string, string>;
              const rowNumber = processed + 1; // +1 for header row

              try {
                const validated = validateVoterImportRow.parse(rowData);
                const genderStr = typeof validated.gender === 'string' ? validated.gender.toUpperCase() : null;
                const statusStr = typeof validated.supportstatus === 'string' ? validated.supportstatus.toUpperCase() : 'UNKNOWN';
                
                votersToCreate.push({
                  candidateId,
                  name: validated.name,
                  phone: typeof validated.phone === 'string' ? validated.phone : null,
                  epicId: typeof validated.epicid === 'string' ? validated.epicid : null,
                  boothNumber: typeof validated.boothnumber === 'string' ? validated.boothnumber : null,
                  age: validated.age ? parseInt(String(validated.age), 10) : null,
                  gender: genderStr,
                  supportStatus: statusStr,
                  consentGiven: String(validated.consentgiven).toLowerCase() === 'true',
                  // Add other fields as necessary, e.g., address, tags
                });

                if (votersToCreate.length >= BATCH_SIZE) {
                  parser.pause();
                  await insertBatch(votersToCreate, candidateId, job.id!, userId);
                  created += votersToCreate.length;
                  votersToCreate.length = 0; // Clear the array
                  parser.resume();
                }
              } catch (validationError: any) {
                skipped++;
                errors.push({ row: rowNumber, reason: validationError.message || 'Validation failed' });
              }

              // Emit progress every N rows or periodically
              if (processed % 100 === 0) {
                const progressUpdate = {
                  jobId: job.id,
                  processed,
                  total: processed,
                  created,
                  skipped,
                  errors,
                  status: 'processing' as const,
                };
                socketService.emitToUser(userId, 'voter-import:progress', progressUpdate);
                socketService.emitToCandidate(candidateId, 'voter-import:progress', progressUpdate);
                await job.updateProgress(progressUpdate);
              }
            },
            complete: async () => {
              if (votersToCreate.length > 0) {
                await insertBatch(votersToCreate, candidateId, job.id!, userId);
                created += votersToCreate.length;
              }
              resolve();
            },
            error: (err) => {
              logger.error(`Error parsing CSV for job ${job.id}: ${err.message}`);
              reject(err);
            },
          });
        });

        const finalResult = {
          jobId: job.id,
          processed,
          total: processed,
          created,
          skipped,
          errors,
          status: 'completed' as const,
        };
        await job.updateProgress(finalResult);
        socketService.emitToUser(userId, 'voter-import:complete', finalResult);
        socketService.emitToCandidate(candidateId, 'voter-import:complete', finalResult);
        NotificationService.create(candidateId, userId, {
          title: 'Voter Import Complete',
          message: `Successfully imported ${created} voters. ${skipped} skipped.`,
          type: 'IMPORT_COMPLETE',
          link: `/voters?importJobId=${job.id}`,
        });
        logger.info(`Voter import job ${job.id} completed. Created: ${created}, Skipped: ${skipped}, Errors: ${errors.length}`);
      } catch (error: any) {
        logger.error(`Voter import job ${job.id} failed: ${error.message}`);
        const finalResult = {
          jobId: job.id,
          processed,
          total: processed,
          created,
          skipped,
          errors,
          status: 'failed' as const,
          errorMessage: error.message,
        };
        await job.updateProgress(finalResult);
        socketService.emitToUser(userId, 'voter-import:failed', finalResult);
        socketService.emitToCandidate(candidateId, 'voter-import:failed', finalResult);
        NotificationService.create(candidateId, userId, {
          title: 'Voter Import Failed',
          message: `Import job ${job.id} failed. Reason: ${error.message}`,
          type: 'IMPORT_FAILED',
          link: `/voters?importJobId=${job.id}`,
        });
      } finally {
        // Clean up the temporary file
        try {
          unlinkSync(filePath);
        } catch (err) {
          logger.warn(`Failed to delete temporary file ${filePath}`);
        }
      }
    },
    { connection: conn },
  );

  logger.info('Voter import worker started');
  return _voterImportWorker;
}

async function insertBatch(voters: any[], _candidateId: string, jobId: string, _userId: string) {
  try {
    await prisma.voter.createMany({ data: voters });
  } catch (error: any) {
    logger.error(`Failed to insert batch for job ${jobId}: ${error.message}`);
    // For now, re-throw to fail the job, or handle partial failures more gracefully
    throw error;
  }
}