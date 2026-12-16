import fs from 'node:fs/promises';
import path from 'node:path';
import nodemailer from 'nodemailer';
import { env } from '../../config/env.js';

/** SMTP, when it's set up (SMTP_HOST); otherwise emails go to the outbox folder. */
const transport = env.mail.host
  ? nodemailer.createTransport({
      host: env.mail.host,
      port: env.mail.port,
      secure: env.mail.secure,
      ...(env.mail.user ? { auth: { user: env.mail.user, pass: env.mail.pass } } : {}),
      // A wrong host or port fails within seconds instead of hanging.
      connectionTimeout: 15_000,
      greetingTimeout: 10_000,
      socketTimeout: 30_000,
    })
  : null;

/**
 * The email set-up as the admin may see it: never the password, only whether one is set.
 */
export function mailSettings() {
  return {
    configured: Boolean(transport),
    host: env.mail.host || null,
    port: env.mail.port,
    secure: env.mail.secure,
    user: env.mail.user || null,
    passwordSet: Boolean(env.mail.pass),
    from: env.mail.from,
    replyTo: env.mail.replyTo,
    bcc: env.mail.bcc || null,
    publicUrl: env.publicUrl,
  };
}

/** A plain explanation of why the mail server said no (never includes the password). */
export function describeMailError(error) {
  const code = error?.code ?? '';
  if (code === 'EAUTH') {
    return 'The mail server did not accept the username or password. For Gmail, use an App Password (16 letters), not your normal password.';
  }
  if (['ECONNECTION', 'ETIMEDOUT', 'ESOCKET', 'EDNS', 'ECONNREFUSED'].includes(code) || /timeout|ENOTFOUND|ECONNREFUSED/i.test(error?.message ?? '')) {
    return `Could not reach the mail server at ${env.mail.host}:${env.mail.port}. Check SMTP_HOST and SMTP_PORT, and that SMTP_SECURE is true for port 465 and false for 587.`;
  }
  if (code === 'EENVELOPE') return `The mail server refused the sender or the recipient: ${error.message}`;
  return `The mail server answered: ${String(error?.message ?? 'unknown error').slice(0, 300)}`;
}

/** Asks the mail server whether it accepts the login, without sending anything. */
export async function checkMail() {
  if (!transport) return { ok: false, message: 'Email is not set up yet: there is no SMTP_HOST in server/.env.' };
  try {
    await transport.verify();
    return { ok: true, message: `Connected: ${env.mail.host} accepted the login.` };
  } catch (error) {
    return { ok: false, message: describeMailError(error) };
  }
}

let warned = false;

/**
 * Sends one email. Without SMTP it is written to server/outbox/ as an .html
 * file you can open in a browser (in development), so templates can be checked
 * without sending anything.
 * `replyTo` is for emails to the studio (reply goes to the customer), which also skip the studio's own copy.
 * @param {{ to: string, subject: string, html: string, text: string, tag: string, replyTo?: string, copy?: boolean }} message
 */
export async function sendMail({ to, subject, html, text, tag, replyTo = env.mail.replyTo, copy = true }) {
  if (transport) {
    await transport.sendMail({ from: env.mail.from, replyTo, to, ...(copy && env.mail.bcc ? { bcc: env.mail.bcc } : {}), subject, html, text });
    return { sent: true };
  }
  if (env.isProduction) {
    if (!warned) console.warn('Email is not set up (SMTP_HOST), so order emails are not being sent.');
    warned = true;
    return { sent: false };
  }
  await fs.mkdir(env.outboxDir, { recursive: true });
  const file = path.join(env.outboxDir, `${new Date().toISOString().replace(/[:.]/g, '-')}-${tag}.html`);
  await fs.writeFile(file, html, 'utf8');
  console.log(`Email "${subject}" (to ${to}) saved to outbox/${path.basename(file)} — SMTP is not set up.`);
  return { sent: false, file };
}
