import { prisma } from '../../config/database';
import { AddonType } from '@prisma/client';
import { AI_TEXT_LIMITS } from '../../middleware/ai-credit-check';

export class BillingHelper {
  /**
   * Automatically deducts credits from available Add-Ons if the base plan limit is reached.
   * Should be called after successful credit consumption (e.g. AI generation).
   */
  static async consumeAiCredits(candidateId: string, amount: number) {
    // 1. Get current subscription to find plan and billing cycle
    const subscription = await prisma.subscription.findUnique({
      where: { candidateId },
    });

    if (!subscription) return;

    // 2. Calculate total usage in the current billing period (including the just-logged request)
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

    const totalUsedAfterCurrent = usage._sum.creditsUsed || 0;
    const planLimit = AI_TEXT_LIMITS[subscription.planTier] || 0;

    // 3. Determine how much of the current 'amount' exceeds the plan limit
    const amountToDeductFromAddons = Math.max(0, Math.min(amount, totalUsedAfterCurrent - planLimit));

    if (amountToDeductFromAddons > 0) {
      await this.processAddonDeduction(candidateId, amountToDeductFromAddons);
    }
  }

  private static async processAddonDeduction(candidateId: string, amount: number) {
    let remainingToDeduct = amount;

    // Use a transaction to ensure atomic updates and prevent race conditions
    await prisma.$transaction(async (tx) => {
      // Find active non-expired AI text packs, oldest first (FIFO)
      // We order by purchasedAt to guarantee we use the first purchased credits
      const addons = await tx.addOn.findMany({
        where: {
          candidateId,
          type: AddonType.AI_TEXT_PACK,
          remaining: { gt: 0 },
          expiresAt: { gt: new Date() },
        },
        orderBy: { purchasedAt: 'asc' },
      });

      for (const addon of addons) {
        if (remainingToDeduct <= 0) break;

        const deduction = Math.min(addon.remaining, remainingToDeduct);
        
        await tx.addOn.update({
          where: { id: addon.id },
          data: { remaining: { decrement: deduction } },
        });

        remainingToDeduct -= deduction;
      }
    });
  }
}