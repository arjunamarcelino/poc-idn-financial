import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { DocumentService } from './document.service';
import type { UploadUrlRequest } from '@repo/shared-types';

@Controller('documents')
export class DocumentController {
  constructor(private readonly documentService: DocumentService) {}

  @Post('upload-url')
  async getUploadUrl(@Body() body: UploadUrlRequest) {
    return this.documentService.createDocument(body);
  }

  @Post(':id/process')
  async processDocument(@Param('id') id: string) {
    return this.documentService.processDocument(id);
  }

  @Get(':id/status')
  async getStatus(@Param('id') id: string) {
    return this.documentService.getDocumentStatus(id);
  }

  @Get()
  async listDocuments() {
    return this.documentService.listDocuments();
  }
}
