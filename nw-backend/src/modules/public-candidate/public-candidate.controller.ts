import { Request, Response } from 'express';
import { prisma } from '../../config/database';
import { sendSimpleEmail } from '../../services/email.service';
import { logger } from '../../utils/logger';

export const PublicCandidateController = {
  async getCandidate(req: Request, res: Response) {
    const { slug } = req.params;
    const candidate = await prisma.candidate.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        photoUrl: true,
        bio: true,
        manifesto: true,
        primaryColor: true,
        secondaryColor: true,
        websiteUrl: true,
      },
    });
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });
    return res.json({ data: candidate });
  },

  async getPressKit(req: Request, res: Response) {
    const { slug } = req.params;
    const candidate = await prisma.candidate.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        manifesto: true,
        pressReleases: true,
        documents: true,
      },
    });
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });
    return res.json({
      data: {
        name: candidate.name,
        manifesto: candidate.manifesto,
        pressReleases: candidate.pressReleases ?? [],
        documents: candidate.documents ?? [],
      },
    });
  },

  async getEvents(req: Request, res: Response) {
    const { slug } = req.params;
    const candidate = await prisma.candidate.findUnique({
      where: { slug },
      select: {
        id: true,
        calendarEvents: true,
      },
    });
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });
    return res.json({ data: candidate.calendarEvents ?? [] });
  },
  
  async postGrievance(req: Request, res: Response) {
    const { slug } = req.params;
    const { name, email, message } = req.body;
    const candidate = await prisma.candidate.findUnique({ where: { slug }, select: { id: true } });
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

    const created = await prisma.publicSubmission.create({
      data: {
        candidateId: candidate.id,
        type: 'grievance',
        payload: { message },
        submitterName: name || null,
        submitterEmail: email || null,
        ip: req.ip,
      },
    });

    // notify candidate admins (campaign managers & candidate user)
    try {
      const admins = await prisma.user.findMany({ where: { candidateId: candidate.id, isActive: true, role: { in: ['CANDIDATE', 'CAMPAIGN_MANAGER', 'PARTY_ADMIN'] } }, select: { id: true, email: true, fullName: true } });
      for (const admin of admins) {
        // create a notification record
        await prisma.notification.create({
          data: {
            candidateId: candidate.id,
            userId: admin.id,
            type: 'SYSTEM',
            title: 'New grievance submitted',
            body: `${name || 'Anonymous'} submitted a grievance: ${message?.slice(0, 240)}`,
            metadata: { submissionId: created.id },
          },
        });

        // send email
        if (admin.email) {
          await sendSimpleEmail(admin.email, `New grievance for ${slug}`, `A new grievance was submitted on the public mini-site for ${slug}.

      Name: ${name || 'Anonymous'}
      Email: ${email || 'N/A'}
      Message: ${message || ''}

      View in dashboard to take action.`).catch((err) => logger.warn({ err }, 'sendSimpleEmail failed'));
        }
      }
    } catch (err) {
      logger.warn({ err }, 'Failed to notify admins about public grievance');
    }

    return res.status(201).json({ status: 'ok', id: created.id });
  },

  async postVolunteer(req: Request, res: Response) {
    const { slug } = req.params;
    const { name, phone, email } = req.body;
    const candidate = await prisma.candidate.findUnique({ where: { slug }, select: { id: true } });
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

    const created = await prisma.publicSubmission.create({
      data: {
        candidateId: candidate.id,
        type: 'volunteer',
        payload: { phone },
        submitterName: name || null,
        submitterEmail: email || null,
        submitterPhone: phone || null,
        ip: req.ip,
      },
    });

    try {
      const admins = await prisma.user.findMany({ where: { candidateId: candidate.id, isActive: true, role: { in: ['CANDIDATE', 'CAMPAIGN_MANAGER', 'PARTY_ADMIN'] } }, select: { id: true, email: true, fullName: true } });
      for (const admin of admins) {
        await prisma.notification.create({
          data: {
            candidateId: candidate.id,
            userId: admin.id,
            type: 'SYSTEM',
            title: 'New volunteer signup',
            body: `${name || 'Anonymous'} signed up to volunteer. Phone: ${phone || 'N/A'}`,
            metadata: { submissionId: created.id },
          },
        });

        if (admin.email) {
          await sendSimpleEmail(admin.email, `New volunteer for ${slug}`, `A new volunteer signup was received on the public mini-site for ${slug}.

      Name: ${name || 'Anonymous'}
      Phone: ${phone || 'N/A'}
      Email: ${email || 'N/A'}

      View in dashboard to follow up.`).catch((err) => logger.warn({ err }, 'sendSimpleEmail failed'));
        }
      }
    } catch (err) {
      logger.warn({ err }, 'Failed to notify admins about volunteer submission');
    }

    return res.status(201).json({ status: 'ok', id: created.id });
  },
};
