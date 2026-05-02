import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ProcessingService } from './processing.service';

export const DOCUMENT_QUEUE = 'document-processing';

@Module({
  imports: [
    BullModule.registerQueue({
      name: DOCUMENT_QUEUE,
    }),
  ],
  providers: [ProcessingService],
  exports: [ProcessingService],
})
export class ProcessingModule {}
