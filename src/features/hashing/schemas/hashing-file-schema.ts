import {
  documentFileSchema,
  hasSupportedFileMetadata,
  maxDocumentFileSize,
  type DocumentFileFormValues,
} from '@/lib/validation/document-file';

export const maxHashingFileSize = maxDocumentFileSize;
export { hasSupportedFileMetadata };

export const hashingFileSchema = documentFileSchema;

export type HashingFileFormValues = DocumentFileFormValues;
