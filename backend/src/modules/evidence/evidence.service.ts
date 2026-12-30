import * as cloudinaryImport from 'cloudinary';
import { AppError } from '../../lib/app-error';
import { prisma } from '../../lib/prisma';
import { Role } from '../auth/auth.jwt';
import { isAllowedFileType, MAX_FILE_SIZE_BYTES, ListEvidenceQuery } from './evidence.schema';

interface CloudinaryClient {
  config: (options: Record<string, string>) => void;
  uploader: {
    upload: (options: {
      buffer: Buffer;
      originalname: string;
      contentType: string;
      folder: string;
    }) => Promise<{ secure_url: string }>;
  };
  api: {
    v2: {
      url_to_delete: (options: { url: string }) => Promise<unknown>;
    };
  };
}

const cloudinary = cloudinaryImport as unknown as CloudinaryClient;

cloudinary.config({
  cloud_name: process.env.STORAGE_BUCKET ?? '',
  api_key: process.env.STORAGE_KEY ?? '',
  api_secret: process.env.STORAGE_SECRET ?? '',
});

export interface EvidenceFile {
  mimetype: string;
  size: number;
  originalname: string;
  buffer: Buffer;
}

async function uploadFileToStorage(file: EvidenceFile): Promise<string> {
  const result = await cloudinary.uploader.upload({
    buffer: file.buffer,
    originalname: file.originalname,
    contentType: file.mimetype,
    folder: 'evidence',
  });
  return result.secure_url;
}

async function removeFileFromStorage(fileUrl: string): Promise<void> {
  try {
    await cloudinary.api.v2.url_to_delete({ url: fileUrl });
  } catch {
    // Best effort: ignore storage cleanup failures.
  }
}

export async function listEvidence(
  organizationId: string,
  consumptionRecordId: string,
  query: ListEvidenceQuery
) {
  const record = await prisma.consumptionRecord.findFirst({
    where: { id: consumptionRecordId, organizationId },
    select: { id: true },
  });

  if (!record) {
    throw new AppError('NOT_FOUND', 'Consumption record not found', 404);
  }

  const { page, limit } = query;
  const where = { consumptionRecordId, organizationId };

  const [items, total] = await Promise.all([
    prisma.evidence.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        uploadedBy: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.evidence.count({ where }),
  ]);

  return {
    items,
    meta: { page, limit, total },
  };
}

export async function uploadEvidence(
  organizationId: string,
  userId: string,
  consumptionRecordId: string,
  file: EvidenceFile
) {
  if (!isAllowedFileType(file.mimetype)) {
    throw new AppError(
      'FILE_TYPE_NOT_ALLOWED',
      'File type not allowed. Allowed types: image/jpeg, image/png, application/pdf',
      400
    );
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new AppError(
      'FILE_TOO_LARGE',
      `File must be at most ${MAX_FILE_SIZE_BYTES} bytes`,
      400
    );
  }

  const record = await prisma.consumptionRecord.findFirst({
    where: { id: consumptionRecordId, organizationId },
    select: { id: true },
  });

  if (!record) {
    throw new AppError('NOT_FOUND', 'Consumption record not found', 404);
  }

  const fileUrl = await uploadFileToStorage(file);

  const evidence = await prisma.evidence.create({
    data: {
      organizationId,
      consumptionRecordId,
      fileUrl,
      fileName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      uploadedById: userId,
    },
  });

  return evidence;
}

export async function removeEvidence(
  organizationId: string,
  userId: string,
  role: Role,
  evidenceId: string
) {
  const evidence = await prisma.evidence.findFirst({
    where: { id: evidenceId, organizationId },
  });

  if (!evidence) {
    throw new AppError('NOT_FOUND', 'Evidence not found', 404);
  }

  if (evidence.uploadedById !== userId && role !== Role.AUDITOR) {
    throw new AppError(
      'FORBIDDEN',
      'Only the uploader or an auditor can delete evidence',
      403
    );
  }

  await removeFileFromStorage(evidence.fileUrl);
  await prisma.evidence.delete({ where: { id: evidence.id } });
  return evidence;
}
