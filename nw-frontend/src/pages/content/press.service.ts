import { prisma } from '../../config/database';
import { NotFoundError } from '../../utils/errors';
import { buildPaginationMeta } from '../../utils/response';
import { getPaginationOffset } from '../../utils/pagination';
import { Sentiment } from '@prisma/client';

export const PressService = {
  // ── Press Releases ──────────────────────────────────────────────────────────

  async listReleases(candidateId: string, query: { page: number; limit: number }) {
    const { page, limit } = query;
    const where = { candidateId, deletedAt: null };

    const [total, items] = await Promise.all([
      prisma.pressRelease.count({ where }),
      prisma.pressRelease.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async createRelease(candidateId: string, data: { title: string; body: string; mediaUrls?: string[] }) {
    return prisma.pressRelease.create({
      data: { ...data, candidateId },
    });
  },

  async getRelease(id: string, candidateId: string) {
    const release = await prisma.pressRelease.findFirst({
      where: { id, candidateId, deletedAt: null },
    });
    if (!release) throw new NotFoundError('Press Release');
    return release;
  },

  async updateRelease(id: string, candidateId: string, data: Partial<{ title: string; body: string; mediaUrls: string[] }>) {
    const release = await this.getRelease(id, candidateId);
    return prisma.pressRelease.update({
      where: { id: release.id },
      data,
    });
  },

  async publishRelease(id: string, candidateId: string) {
    const release = await this.getRelease(id, candidateId);
    return prisma.pressRelease.update({
      where: { id: release.id },
      data: { publishedAt: new Date(), isPublic: true },
    });
  },

  async deleteRelease(id: string, candidateId: string) {
    const release = await this.getRelease(id, candidateId);
    return prisma.pressRelease.update({
      where: { id: release.id },
      data: { deletedAt: new Date() },
    });
  },

  // ── Media Clippings ─────────────────────────────────────────────────────────

  async listClippings(candidateId: string, query: { page: number; limit: number }) {
    const { page, limit } = query;
    const where = { candidateId };

    const [total, items] = await Promise.all([
      prisma.pressClipping.count({ where }),
      prisma.pressClipping.findMany({
        where,
        orderBy: { publicationDate: 'desc' },
        skip: getPaginationOffset(page, limit),
        take: limit,
      }),
    ]);

    return { items, meta: buildPaginationMeta(total, page, limit) };
  },

  async createClipping(
    candidateId: string,
    data: {
      url: string;
      headline: string;
      source: string;
      publicationDate: Date;
      sentiment: Sentiment;
      notes?: string;
    }
  ) {
    return prisma.pressClipping.create({
      data: { ...data, candidateId },
    });
  },

  async deleteClipping(id: string, candidateId: string) {
    const clipping = await prisma.pressClipping.findFirst({
      where: { id, candidateId },
    });
    if (!clipping) throw new NotFoundError('Media Clipping');

    return prisma.pressClipping.delete({
      where: { id },
    });
  },
};