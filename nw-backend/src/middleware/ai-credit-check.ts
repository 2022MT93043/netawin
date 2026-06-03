import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { PlanTier } from '@prisma/client';

/**
 * AI Credit Limits per Month per Plan Tier.
 * Defined based on NetaWin's feature specifications.
 */
export const AI_TEXT_LIMITS: Record<PlanTier, number> = {
  PLAN_1: 50,
  PLAN_2: 250,
  PLAN_3: 1000,
  PLAN_4: 5000,
  PLAN_5: 25000,
  PROFILE_BUILDER: 10,
  DORMANT: 0
};

/**
 * Middleware to verify that the candidate has sufficient AI credits 
 * before allowing a generation request.
 */
export const aiCreditCheck = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const candidateId = req.user?.candidateId;

    if (!candidateId) {
      return res.status(401).json({ success: false, error: 'Candidate context missing' });
    }

    // 1. Fetch current subscription to identify plan and billing cycle
    const subscription = await prisma.subscription.findUnique({
      where: { candidateId },
    });

    if (!subscription || (subscription.status !== 'ACTIVE' && subscription.status !== 'TRIALING')) {
      return res.status(402).json({
        success: false,
        error: 'An active subscription is required to use AI features.',
        code: 'PAYMENT_REQUIRED',
      });
    }

    // 2. Calculate used credits in current billing period
    const usage = await prisma.aiCreditLog.aggregate({
      where: {
        candidateId,
        success: true,
        createdAt: {
          gte: subscription.currentPeriodStart,
          lte: subscription.currentPeriodEnd,
        },
      },
      _sum: {
        creditsUsed: true,
      },
    });

    const creditsUsed = usage._sum.creditsUsed || 0;
    const planLimit = AI_TEXT_LIMITS[subscription.planTier] || 0;
    
    // Assume a standard cost of 5 credits per generation request
    const costPerRequest = 5;

    // 3. Check if plan limit is exceeded
    if (creditsUsed + costPerRequest > planLimit) {
      // 4. Check for Add-On credits if plan limit is hit
      const addons = await prisma.addOn.aggregate({
        where: {
          candidateId,
          type: 'AI_TEXT_PACK',
          remaining: { gt: 0 },
          expiresAt: { gt: new Date() },
        },
        _sum: {
          remaining: true,
        },
      });

      const totalAddonRemaining = addons._sum.remaining || 0;

      if (creditsUsed + costPerRequest > planLimit + totalAddonRemaining) {
        return res.status(402).json({
          success: false,
          error: 'AI credits exhausted. Please upgrade your plan or purchase an AI credit pack.',
          code: 'AI_CREDITS_EXHAUSTED',
          data: {
            limit: planLimit,
            used: creditsUsed,
            remaining: Math.max(0, planLimit + totalAddonRemaining - creditsUsed),
          },
        });
      }
    }

    return next();
  } catch (error) {
    return next(error);
  }
};