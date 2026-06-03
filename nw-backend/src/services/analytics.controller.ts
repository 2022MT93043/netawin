import { Request, Response } from 'express';
import { analyticsService } from '../services/analytics.service';
import { z } from 'zod';

/**
 * Controller for handling analytics-related requests.
 */
export const getOverview = async (req: Request, res: Response) => {
  try {
    const candidateId = req.user.id; // Extracted from auth middleware
    const data = await analyticsService.getDashboardOverview(candidateId);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard overview',
      message: error.message,
    });
  }
};

const GetTopContentSchema = z.object({
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format, expected YYYY-MM-DD'),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format, expected YYYY-MM-DD'),
  channel: z.string().optional(),
  limit: z.string().optional().default('5').transform(Number),
});

export const getTopContent = async (req: Request, res: Response) => {
  try {
    const candidateId = req.user.id;
    const { dateFrom, dateTo, channel, limit } = GetTopContentSchema.parse(req.query);

    const data = await analyticsService.getTopContentByEngagement(
      candidateId,
      dateFrom,
      dateTo,
      channel,
      limit
    );

    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: 'Failed to fetch top content', message: error.message });
  }
};

export const getChannelStats = async (req: Request, res: Response) => {
  try {
    const candidateId = req.user.id;
    const data = await analyticsService.getChannelMetrics(candidateId);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch channel metrics',
    });
  }
};

export const getSupportDistribution = async (req: Request, res: Response) => {
  try {
    const candidateId = req.user.id;
    const data = await analyticsService.getVoterSupportDistribution(candidateId);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch support distribution',
    });
  }
};

export const getVoterAnalytics = async (req: Request, res: Response) => {
  try {
    const candidateId = req.user.id;
    const { voterId } = req.params;

    const data = await analyticsService.getVoterAnalytics(voterId, candidateId);

    if (!data) {
      return res.status(404).json({ success: false, error: 'Voter not found' });
    }

    return res.status(200).json({ success: true, data });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch voter analytics',
    });
  }
};

export const getBoothIntelligence = async (req: Request, res: Response) => {
  try {
    const candidateId = req.user.id;
    const data = await analyticsService.getBoothIntelligence(candidateId);

    return res.status(200).json({
      success: true,
      data
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch booth intelligence'
    });
  }
};

export const getCampaignAnalytics = async (req: Request, res: Response) => {
  try {
    const candidateId = req.user.id;
    const { campaignId } = req.params;
    const data = await analyticsService.getCampaignAnalytics(candidateId, campaignId);

    return res.status(200).json({
      success: true,
      data
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: 'Failed to fetch campaign analytics' });
  }
};

export const getCampaignTopAgents = async (req: Request, res: Response) => {
  try {
    const candidateId = req.user.id;
    const { campaignId } = req.params;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;

    const data = await analyticsService.getCampaignTopAgents(candidateId, campaignId, limit);

    return res.status(200).json({
      success: true,
      data
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: 'Failed to fetch campaign top agents' });
  }
};
