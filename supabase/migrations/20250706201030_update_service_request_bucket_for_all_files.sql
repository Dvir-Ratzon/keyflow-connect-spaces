
-- Update the service-request-images bucket to support all file types
UPDATE storage.buckets 
SET allowed_mime_types = ARRAY[
  'image/jpeg',
  'image/jpg', 
  'image/png',
  'image/gif',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/rtf',
  'application/rtf',
  'application/zip',
  'application/x-rar-compressed',
  'application/vnd.rar',
  'application/x-zip-compressed'
]
WHERE id = 'service-request-images';

-- Update file size limit to 20MB (20 * 1024 * 1024 bytes)
UPDATE storage.buckets 
SET file_size_limit = 20971520
WHERE id = 'service-request-images';

-- Ensure the bucket is public for downloads
UPDATE storage.buckets 
SET public = true
WHERE id = 'service-request-images';
