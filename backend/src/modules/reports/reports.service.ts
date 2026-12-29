import { Prisma } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import { ListPublicReportsQuery } from './reports.schema';

const PUBLIC_REPORT_SELECT = {
  id: true,
  title: true,
  periodStart: true,
  periodEnd: true,
  snapshot: true,
  fileUrl: true,
  isPublic: true,
  createdAt: true,
  organization: {
    select: {
      name: true,
      industry: true,
    },
  },
} satisfies Prisma.ReportSelect;

/**
 * Lists published public ESG reports (isPublic = true only).
 */
export async function listPublicReports(query: ListPublicReportsQuery) {
  const { page, limit, search } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.ReportWhereInput = {
    isPublic: true,
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { organization: { name: { contains: search, mode: 'insensitive' } } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.report.findMany({
      where,
      select: PUBLIC_REPORT_SELECT,
      orderBy: { periodEnd: 'desc' },
      skip,
      take: limit,
    }),
    prisma.report.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

/**
 * Returns a single published public report by id, or 404 if missing or private.
 */
export async function getPublicReportById(id: string) {
  const report = await prisma.report.findFirst({
    where: { id, isPublic: true },
    select: PUBLIC_REPORT_SELECT,
  });

  if (!report) {
    throw new AppError('NOT_FOUND', 'Public report not found', 404);
  }

  return report;
}
