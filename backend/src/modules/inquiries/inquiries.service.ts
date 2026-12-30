import { Prisma } from '@prisma/client';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import { CreateInquiryInput, ListInquiriesQuery } from './inquiries.schema';

/**
 * Stores a public contact message, business inquiry, or sustainability assessment submission.
 */
export async function createInquiry(input: CreateInquiryInput) {
  return prisma.inquiry.create({
    data: {
      type: input.type,
      name: input.name,
      email: input.email.toLowerCase(),
      company: input.company,
      phone: input.phone,
      message: input.message,
      details: input.details !== undefined ? (input.details as Prisma.InputJsonValue) : undefined,
    },
  });
}

/**
 * Lists submitted inquiries (Platform Admin only), newest first, with optional type and search filters.
 */
export async function listInquiries(query: ListInquiriesQuery) {
  const { page, limit, type, search } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.InquiryWhereInput = {
    ...(type ? { type } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { company: { contains: search, mode: 'insensitive' } },
            { message: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.inquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.inquiry.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

/**
 * Returns a single inquiry by id or throws 404.
 */
export async function getInquiryById(id: string) {
  const inquiry = await prisma.inquiry.findUnique({ where: { id } });

  if (!inquiry) {
    throw new AppError('NOT_FOUND', 'Inquiry not found', 404);
  }

  return inquiry;
}
