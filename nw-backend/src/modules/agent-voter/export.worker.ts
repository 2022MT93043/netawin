import { Worker, Job } from 'bullmq';
import { AgentVoterService } from './agent-voter.service';
import { supabaseAdmin } from '../../config/supabase';
import { socketService } from '../../services/socket.service';
import { logger } from '../../utils/logger';
import { redisConnection } from '../../config/redis';

/**
 * Worker to handle heavy CSV generation tasks in the background.
 */
export const exportWorker = new Worker(
  'export-queue',
  async (job: Job) => {
    const { candidateId, userId, query } = job.data;
    const filename = `exports/voters_${candidateId}_${Date.now()}.csv`;

    try {
      logger.info(`Starting export job ${job.id} for user ${userId}`);

      // Get the CSV stream from the service
      const stream = await AgentVoterService.exportVoters(candidateId, query);

      // Convert stream to Buffer (or pipe directly if your storage client supports it)
      const chunks: any[] = [];
      for await (const chunk of stream) {
        chunks.push(chunk);
      }
      const buffer = Buffer.concat(chunks);

      // Upload to Supabase/Cloudflare R2 storage
      const { error } = await supabaseAdmin.storage
        .from('netawin-media')
        .upload(filename, buffer, {
          contentType: 'text/csv',
          upsert: true,
        });

      if (error) throw error;

      // Generate a signed URL for secure download (valid for 24 hours)
      const { data: signedUrlData, error: urlError } = await supabaseAdmin.storage
        .from('netawin-media')
        .createSignedUrl(filename, 86400);

      if (urlError) throw urlError;

      // Notify the user via WebSocket
      socketService.toUser(userId).emit('export:ready', {
        type: 'VOTER_LIST',
        downloadUrl: signedUrlData.signedUrl,
        message: 'Your voter export is ready for download.',
      });

      return { url: signedUrlData.signedUrl };
    } catch (err: any) {
      logger.error({ err, jobId: job.id }, 'Export job failed');

      socketService.toUser(userId).emit('export:failed', {
        message: 'Failed to generate voter export. Please try again.',
      });

      throw err;
    }
  },
  { connection: redisConnection },
);
