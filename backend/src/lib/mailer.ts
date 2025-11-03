import { Resend } from 'resend';
import config from '../config/env.js';
import logger from './logger.js';

const resend = new Resend(config.resendApiKey);

export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  from = 'NovaCart <no-reply@novacart.shop>'
): Promise<void> {
  try {
    await resend.emails.send({
      from,
      to,
      subject,
      html
    });
  } catch (error) {
    logger.error({ error }, 'Failed to send email');
    throw error;
  }
}
