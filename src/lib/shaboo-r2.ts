import { S3Client, HeadObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Log only a small allowlist of SDK fields: messages and request objects can contain
// credentials, signed URLs, or other sensitive configuration.
function safeField(value: unknown): string | undefined {
  return typeof value === 'string' && /^[A-Za-z0-9_.:-]{1,128}$/.test(value) ? value : undefined;
}
function logR2Error(operation: string, file: string, error: unknown) {
  const details = error as { name?: unknown; Code?: unknown; code?: unknown; $metadata?: { httpStatusCode?: unknown; requestId?: unknown } };
  console.error('R2 object request failed', {
    operation,
    key: file,
    errorName: safeField(details?.name) ?? 'UnknownError',
    errorCode: safeField(details?.Code) ?? safeField(details?.code),
    status: typeof details?.$metadata?.httpStatusCode === 'number' ? details.$metadata.httpStatusCode : undefined,
    requestId: safeField(details?.$metadata?.requestId),
  });
}

function client() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  const missing = [
    ['R2_ACCOUNT_ID', R2_ACCOUNT_ID], ['R2_ACCESS_KEY_ID', R2_ACCESS_KEY_ID],
    ['R2_SECRET_ACCESS_KEY', R2_SECRET_ACCESS_KEY], ['R2_BUCKET', R2_BUCKET],
  ].filter(([, value]) => !value).map(([name]) => name);
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET) {
    console.error('R2 configuration missing environment variables', { missing });
    throw new Error('R2 is not configured');
  }
  return { bucket: R2_BUCKET, s3: new S3Client({ region: 'auto', endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY } }) };
}
export async function videoExists(file: string): Promise<boolean> {
  const { s3, bucket } = client();
  try { await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: file })); return true; }
  catch (error: any) {
    logR2Error('HeadObject', file, error);
    if (error?.$metadata?.httpStatusCode === 404 || error?.name === 'NotFound' || error?.name === 'NoSuchKey') return false;
    throw error;
  }
}
export async function videoUrl(file: string): Promise<string> {
  const { s3, bucket } = client();
  try {
    return await getSignedUrl(s3, new GetObjectCommand({ Bucket: bucket, Key: file }), { expiresIn: 3600 });
  } catch (error) {
    logR2Error('presign GetObject', file, error);
    throw error;
  }
}
