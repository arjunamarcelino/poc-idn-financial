// Document status throughout the processing pipeline
export type DocumentStatus =
  | 'pending'
  | 'uploading'
  | 'queued'
  | 'classifying'
  | 'ocr'
  | 'extracting'
  | 'normalizing'
  | 'validating'
  | 'completed'
  | 'failed';

export interface Document {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  status: DocumentStatus;
  uploadUrl?: string;
  resultUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessingJob {
  id: string;
  documentId: string;
  status: DocumentStatus;
  step?: string;
  progress: number; // 0-100
  errorMessage?: string;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
}

// API request/response types
export interface UploadUrlRequest {
  filename: string;
  mimeType: string;
  sizeBytes: number;
}

export interface UploadUrlResponse {
  documentId: string;
  uploadUrl: string;
}

export interface ProcessDocumentResponse {
  jobId: string;
  status: DocumentStatus;
}

export interface DocumentStatusResponse {
  document: Document;
  job?: ProcessingJob;
}

// Worker job payload
export interface ProcessDocumentPayload {
  documentId: string;
  filename: string;
  storagePath: string;
}
