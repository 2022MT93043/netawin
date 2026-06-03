import { PrismaClient, CampaignStatus, PublishStatus, VoterSupport, OppTier, PublishChannel } from '@prisma/client';

const prisma = new PrismaClient();

export class AnalyticsService {
  /**
   * Aggregates high-level metrics for the candidate dashboard.
   */
  async getDashboardOverview(candidateId: string) {
    const [
      totalVoters,
      totalAgents,
      activeCampaigns,
      publishingStats,
      contentCount
    ] = await Promise.all([
      prisma.voter.count({ where: { candidateId, deletedAt: null } }),
      prisma.agent.count({ where: { candidateId, isActive: true, deletedAt: null } }),
      prisma.campaign.count({ where: { candidateId, status: CampaignStatus.ACTIVE, deletedAt: null } }),
      prisma.publishJob.aggregate({
        where: {
          candidateId,
          status: PublishStatus.PUBLISHED
        },
        _sum: {
          reach: true,
          engagement: true,
          impressions: true
        }
      }),
      prisma.publishJob.count({
        where: {
          candidateId,
          status: PublishStatus.PUBLISHED
        }
      })
    ]);

    const reachTotal = publishingStats._sum.reach || 0;
    const engagementTotal = publishingStats._sum.engagement || 0;

    // Engagement rate is calculated as total engagement divided by total reach
    const engagementRate = reachTotal > 0 ? (engagementTotal / reachTotal) : 0;

    return {
      totalVoters,
      totalAgents,
      activeCampaigns,
      contentPublished: contentCount,
      reachTotal,
      engagementRate
    };
  }

  /**
   * Groups reach and engagement metrics by publishing channel.
   */
  async getChannelMetrics(candidateId: string) {
    const metrics = await prisma.publishJob.groupBy({
      by: ['channel'],
      where: {
        candidateId,
        status: PublishStatus.PUBLISHED
      },
      _sum: {
        reach: true,
        impressions: true,
        engagement: true
      },
      _count: {
        id: true
      }
    });

    return metrics.map((m) => ({
      channel: m.channel,
      reach: m._sum.reach || 0,
      impressions: m._sum.impressions || 0,
      engagement: m._sum.engagement || 0,
      postCount: m._count.id
    }));
  }

  /**
   * Calculates the distribution of voter support status across the candidate's database.
   * Groups the VoterSupport enum into Confirmed, Neutral (Swing/Unknown), and Opposition.
   */
  async getVoterSupportDistribution(candidateId: string) {
    const stats = await prisma.voter.groupBy({
      by: ['supportStatus'],
      where: {
        candidateId,
        deletedAt: null,
      },
      _count: {
        _all: true,
      },
    });

    const distribution = {
      confirmed: 0,
      neutral: 0,
      opposition: 0,
    };

    stats.forEach((stat) => {
      const count = stat._count._all;
      if (stat.supportStatus === VoterSupport.CONFIRMED_SUPPORTER || stat.supportStatus === VoterSupport.LIKELY_SUPPORTER) {
        distribution.confirmed += count;
      } else if (stat.supportStatus === VoterSupport.SWING || stat.supportStatus === VoterSupport.UNKNOWN) {
        distribution.neutral += count;
      } else if (stat.supportStatus === VoterSupport.LIKELY_OPPOSITION || stat.supportStatus === VoterSupport.OPPOSITION) {
        distribution.opposition += count;
      }
    });

    return distribution;
  }

  /**
   * Fetches detailed analytics for a specific voter, including survey history.
   */
  async getVoterAnalytics(voterId: string, candidateId: string) {
    const voter = await prisma.voter.findFirst({
      where: { id: voterId, candidateId },
      include: {
        surveyResponses: {
          include: {
            agent: {
              select: { name: true }
            }
          },
          orderBy: { recordedAt: 'desc' }
        }
      }
    });

    if (!voter) return null;

    // Map survey responses to a unified interaction history
    const surveyResponses = voter.surveyResponses.map(s => ({
      id: s.id,
      recordedAt: s.recordedAt,
      agentName: s.agent?.name,
      answers: s.answers,
      notes: s.notes
    }));

    return {
      voterId: voter.id,
      name: voter.name,
      supportStatus: voter.supportStatus,
      lastContactedAt: voter.lastContactAt,
      surveyResponses,
      supportScore: voter.isSupporter ? 100 : 0 // Simplified for now
    };
  }

  /**
   * Retrieves top content pieces by engagement rate within a given period and channel.
   */
  async getTopContentByEngagement(
    candidateId: string,
    dateFrom: string,
    dateTo: string,
    channel?: string,
    limit: number = 5
  ) {
    const where: Prisma.PublishJobWhereInput = {
      candidateId,
      status: PublishStatus.PUBLISHED,
      publishedAt: {
        gte: new Date(dateFrom),
        lte: new Date(dateTo),
      },
      ...(channel && { channel: channel as PublishChannel }),
      reach: { gt: 0 }, // Only consider jobs with actual reach to avoid division by zero
    };

    const topJobs = await prisma.publishJob.findMany({
      where,
      select: {
        id: true,
        channel: true,
        reach: true,
        engagement: true,
        content: {
          select: {
            id: true,
            title: true,
            body: true,
            mediaUrls: true,
            type: true,
          },
        },
      },
      // Order by engagement and reach to get the most relevant jobs before calculating rate
      orderBy: [
        { engagement: 'desc' },
        { reach: 'desc' },
      ],
      take: limit * 2, // Fetch a bit more to ensure we have enough after filtering/sorting by rate
    });

    // Calculate engagement rate and then sort
    const contentWithRates = topJobs.map(job => ({
      id: job.id,
      contentId: job.content.id,
      title: job.content.title,
      body: job.content.body,
      channel: job.channel,
      engagementRate: job.reach > 0 ? (job.engagement / job.reach) * 100 : 0,
      reach: job.reach,
      engagement: job.engagement,
      mediaUrls: job.content.mediaUrls,
      type: job.content.type,
    }));

    return contentWithRates
      .sort((a, b) => b.engagementRate - a.engagementRate)
      .slice(0, limit); // Take the top 'limit' after sorting by rate
  }

  /**
   * Ranks agents by task completion rate within a specific campaign.
   */
  async getCampaignTopAgents(candidateId: string, campaignId: string, limit: number = 5) {
    const agents = await prisma.agent.findMany({
      where: {
        candidateId,
        isActive: true,
        tasks: {
          some: { campaignId }
        }
      },
      select: {
        id: true,
        name: true,
        level: true,
        _count: {
          select: {
            tasks: {
              where: { campaignId }
            }
          }
        }
      }
    });

    const agentStats = await Promise.all(agents.map(async (agent) => {
      const completedCount = await prisma.agentTask.count({
        where: {
          agentId: agent.id,
          campaignId,
          status: 'COMPLETED'
        }
      });

      const totalTasks = agent._count.tasks;
      const completionRate = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0;

      return {
        id: agent.id,
        name: agent.name,
        level: agent.level,
        totalTasks,
        completedTasks: completedCount,
        completionRate
      };
    }));

    // Sort by completion rate (desc), then total tasks (desc) for tie-breaking
    return agentStats
      .sort((a, b) => b.completionRate - a.completionRate || b.totalTasks - a.totalTasks)
      .slice(0, limit);
  }
}

export const analyticsService = new AnalyticsService();