import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';
import config from '../../config/env.js';
import s3 from '../../config/s3.js';

export async function createSignedUploadUrl(
  contentType: string,
  prefix = 'products'
) {
  const key = `${prefix}/${randomUUID()}`;
  const command = new PutObjectCommand({
    Bucket: config.s3.bucket,
    Key: key,
    ContentType: contentType,
    ACL: 'public-read'
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 60 * 5 });
  const url = `https://${config.s3.bucket}.s3.${config.s3.region}.amazonaws.com/${key}`;
  return { uploadUrl, key, url };
}
