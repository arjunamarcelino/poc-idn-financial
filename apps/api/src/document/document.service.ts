import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ProcessingService } from '../processing/processing.service';
import type { UploadUrlRequest } from '@repo/shared-types';

@Injectable()
export class DocumentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly processingService: ProcessingService,
  ) {}

  async createDocument(input: UploadUrlRequest) {
    const document = await this.prisma.document.create({
      data: {
        filename: input.filename,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        status: 'pending',
        // In production, generate a presigned S3/GCS upload URL here
        uploadUrl: `http://localhost:3001/uploads/${Date.now()}-${input.filename}`,
      },
    });

    return {
      documentId: document.id,
      uploadUrl: document.uploadUrl,
    };
  }

  async processDocument(id: string) {
    const document = await this.prisma.document.findUnique({ where: { id } });
    if (!document) throw new NotFoundException('Document not found');

    const job = await this.prisma.processingJob.create({
      data: {
        documentId: id,
        status: 'queued',
      },
    });

    await this.prisma.document.update({
      where: { id },
      data: { status: 'queued' },
    });

    // Push to BullMQ queue
    await this.processingService.enqueueJob({
      documentId: id,
      filename: document.filename,
      storagePath: document.uploadUrl || '',
    });

    return { jobId: job.id, status: 'queued' };
  }

  async getDocumentStatus(id: string) {
    const document = await this.prisma.document.findUnique({
      where: { id },
      include: { jobs: { orderBy: { createdAt: 'desc' }, take: 1 } },
    });
    if (!document) throw new NotFoundException('Document not found');

    return {
      document,
      job: document.jobs[0] || null,
    };
  }

  async listDocuments() {
    return this.prisma.document.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }
}
