import { Request, Response } from 'express';
import { campaignService } from '../services/campaign.service';
import { z } from 'zod';

const createCampaignSchema = z.object({
  title: z.string().min(5),
  description: z.string().min(10),
  region: z.string().min(1),
  audienceSegment: z.string().min(1),
  startDate: z.string(),
  endDate: z.string().optional(),
});

export const listCampaigns = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const candidateId = req.user.id; // Assuming user is attached via auth middleware

    const result = await campaignService.listCampaigns({
      page,
      limit,
      search,
      candidateId,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

export const createCampaign = async (req: Request, res: Response) => {
  try {
    const validatedData = createCampaignSchema.parse(req.body);
    const candidateId = req.user.id;

    const campaign = await campaignService.createCampaign(validatedData, candidateId);

    return res.status(201).json({
      success: true,
      data: campaign,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ success: false, error: 'Validation failed', details: error.errors });
    }
    return res.status(500).json({ success: false, error: error.message });
  }
};

export const archiveCampaign = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const candidateId = req.user.id;

    await campaignService.archiveCampaign(id, candidateId);

    return res.status(200).json({
      success: true,
      message: 'Campaign archived successfully',
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

export const getCampaign = async (req: Request, res: Response) => {
  const campaign = await campaignService.getCampaignById(req.params.id, req.user.id);
  if (!campaign) {
    return res.status(404).json({ success: false, error: 'Campaign not found' });
  }
  return res.status(200).json({ success: true, data: campaign });
};
