import { prisma } from '../../config/database';
import { PlanTier } from '@prisma/client';
import { cache } from '../../utils/cache';

export const AdminBillingService = {
  /**
   * Lists all plan features including their values for each subscription tier.
   */
  async listAllFeatures() {
    return prisma.planFeature.findMany({
      include: { values: true },
      orderBy: { sortOrder: 'asc' },
    });
  },

  /**
   * Creates or updates a plan feature and synchronizes values across all tiers.
   */
  async upsertFeature(data: {
    id?: string;
    label: string;
    description?: string;
    category?: string;
    sortOrder: number;
    values: Record<string, string>;
  }, userId: string, candidateId: string) {
    const feature = await prisma.$transaction(async (tx) => {
      const isNew = !data.id;
      const feature = await tx.planFeature.upsert({
        where: { id: data.id || 'new-feature' },
        create: {
          label: data.label,
          category: data.category,
          description: data.description,
          sortOrder: data.sortOrder,
        },
        update: {
          label: data.label,
          category: data.category,
          description: data.description,
          sortOrder: data.sortOrder,
        },
      });

      // Update values for every tier defined in the payload
      for (const [tier, value] of Object.entries(data.values)) {
        await tx.planFeatureValue.upsert({
          where: { featureId_planTier: { featureId: feature.id, planTier: tier as PlanTier } },
          create: { featureId: feature.id, planTier: tier as PlanTier, value },
          update: { value },
        });
      }

      // Record Audit Log
      await tx.auditLog.create({
        data: {
          userId,
          candidateId,
          action: isNew ? 'CREATE_PLAN_FEATURE' : 'UPDATE_PLAN_FEATURE',
          resource: 'PLAN_FEATURE',
          resourceId: feature.id,
          metadata: {
            label: data.label,
            category: data.category,
            sortOrder: data.sortOrder,
            values: data.values,
          },
        },
      });

      return feature;
    });

    await cache.invalidatePattern('plan:features:*');
    return feature;
  },

  async deleteFeature(id: string, userId: string, candidateId: string) {
    const feature = await prisma.$transaction(async (tx) => {
      const feature = await tx.planFeature.delete({ where: { id } });

      // Record Audit Log
      await tx.auditLog.create({
        data: {
          userId,
          candidateId,
          action: 'DELETE_PLAN_FEATURE',
          resource: 'PLAN_FEATURE',
          resourceId: id,
          metadata: { label: feature.label },
        },
      });

      return feature;
    });

    await cache.invalidatePattern('plan:features:*');
    return feature;
  },

  async reorderFeatures(
    order: { id: string; sortOrder: number }[],
    userId: string,
    candidateId: string,
  ) {
    const updates = await prisma.$transaction(async (tx) => {
      const updates = await Promise.all(
        order.map((item) =>
          tx.planFeature.update({
            where: { id: item.id },
            data: { sortOrder: item.sortOrder },
          }),
        ),
      );

      await tx.auditLog.create({
        data: {
          userId,
          candidateId,
          action: 'REORDER_PLAN_FEATURES',
          resource: 'PLAN_FEATURE',
          resourceId: null,
          metadata: { order },
        },
      });

      return updates;
    });

    await cache.invalidatePattern('plan:features:*');
    return updates;
  },
};