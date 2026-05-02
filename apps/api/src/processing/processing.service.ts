import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { DOCUMENT_QUEUE } from './processing.module';
import type { ProcessDocumentPayload } from '@repo/shared-types';

@Injectable()
export class ProcessingService {
  constructor(@InjectQueue(DOCUMENT_QUEUE) private readonly queue: Queue) {}

  async enqueueJob(payload: ProcessDocumentPayload) {
    const job = await this.queue.add('process', payload, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
    });
    return job;
  }
}
