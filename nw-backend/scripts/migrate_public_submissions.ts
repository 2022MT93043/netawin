import { prisma } from '../src/config/database';
import fs from 'fs/promises';
import path from 'path';

async function main() {
  const file = path.join(__dirname, '..', 'data', 'public_submissions.json');
  try {
    const raw = await fs.readFile(file, 'utf8');
    const arr = JSON.parse(raw || '[]');
    for (const item of arr) {
      await prisma.publicSubmission.upsert({
        where: { id: item.id || '' },
        update: {},
        create: {
          id: item.id,
          candidateId: item.candidateId,
          type: item.type,
          payload: item.payload || {},
          submitterName: item.name || null,
          submitterEmail: item.email || null,
          submitterPhone: item.phone || null,
          ip: item.ip || null,
          createdAt: item.receivedAt ? new Date(item.receivedAt) : new Date(),
        },
      });
    }
    console.log(`Imported ${arr.length} submissions`);
  } catch (err) {
    console.error('Migration failed', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
