import { z } from 'zod';

export const inquiryTypeSchema = z.enum([
  'BUSINESS_INQUIRY',
  'CONTACT',
  'SUSTAINABILITY_ASSESSMENT',
]);

export const createInquirySchema = z.object({
  type: inquiryTypeSchema.default('CONTACT'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().email('Please provide a valid email address').max(200),
  company: z.string().trim().min(2, 'Company name must be at least 2 characters').max(160).optional(),
  phone: z.string().trim().min(5, 'Phone number must be at least 5 characters').max(40).optional(),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(4000, 'Message must not exceed 4000 characters'),
  details: z.record(z.unknown()).optional(),
});

export const listInquiriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  type: inquiryTypeSchema.optional(),
  search: z.string().trim().min(1).max(120).optional(),
});

export const inquiryIdParamSchema = z.object({
  id: z.string().uuid('Inquiry id must be a valid UUID'),
});

export type CreateInquiryInput = z.infer<typeof createInquirySchema>;
export type ListInquiriesQuery = z.infer<typeof listInquiriesQuerySchema>;
