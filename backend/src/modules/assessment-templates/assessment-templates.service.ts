import { prisma } from '../../lib/prisma';

/**
 * Lists active assessment templates.
 * Templates are global (not tenant-scoped) per the data model.
 */
export async function listActiveTemplates() {
  return prisma.assessmentTemplate.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });
}
