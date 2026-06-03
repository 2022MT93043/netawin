import { PublishChannel as PrismaPublishChannel } from '@prisma/client';

export interface VoterImportJobData {
  candidateId: string;
  filePath: string;
  userId: string;
  // Add any other relevant data for the job
}

export interface PublishJobPayload {
  publishJobId: string;
  channel: PrismaPublishChannel;
  contentId: string;
  candidateId: string;
}