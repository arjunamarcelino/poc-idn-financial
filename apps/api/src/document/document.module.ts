import { Module } from '@nestjs/common';
import { DocumentController } from './document.controller';
import { DocumentService } from './document.service';
import { ProcessingModule } from '../processing/processing.module';
import { PrismaService } from '../prisma.service';

@Module({
  imports: [ProcessingModule],
  controllers: [DocumentController],
  providers: [DocumentService, PrismaService],
})
export class DocumentModule {}
