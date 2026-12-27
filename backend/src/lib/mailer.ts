import nodemailer from 'nodemailer';
import { env } from '../config/env';

export interface MailInput {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

function createTransport() {
  if (!env.SMTP_HOST) {
    return null;
  }

  const port = env.SMTP_PORT ?? 587;

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: env.SMTP_USER
      ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
      : undefined,
  });
}

/**
 * Sends an email with Nodemailer (Mailtrap in dev).
 * When SMTP is not configured the message is logged instead,
 * so local development and tests never need a mail server.
 */
export async function sendMail(input: MailInput): Promise<void> {
  const transport = createTransport();

  if (!transport) {
    console.log(`[mailer:dev] to=${input.to} subject="${input.subject}"`);
    return;
  }

  await transport.sendMail({
    from: env.EMAIL_FROM,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
  });
}
