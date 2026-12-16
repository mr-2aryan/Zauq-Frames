import { Router } from 'express';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { rateLimit } from '../../middleware/rateLimit.js';
import { validateBody } from '../../middleware/validate.js';
import { HttpError } from '../../utils/HttpError.js';
import { sampleAlert, sampleOrder, STATUSES } from '../email/email.preview.js';
import { checkMail, describeMailError, mailSettings, sendMail } from '../email/mailer.js';
import { orderAlerts } from '../email/orderAlerts.js';
import { orderEmail } from '../email/orderEmail.js';

/**
 * The admin's Email page: how email is set up (the SMTP settings live in
 * server/.env, never here, and the password is never sent to the browser),
 * a check that the mail server accepts the login, who is emailed when an order
 * comes in, and test sends of the emails with a sample order.
 */
export const emailAdmin = Router();

emailAdmin.get('/', async (_req, res) => {
  res.json({ data: { ...mailSettings(), statuses: STATUSES, alerts: await orderAlerts.get() } });
});

const alertsSchema = z.object({
  enabled: z.boolean(),
  recipients: z
    .array(z.string().trim().toLowerCase().max(160).pipe(z.email('Please enter a valid email address.')))
    .min(1, 'Add at least one email address.')
    .max(5, 'Up to 5 email addresses.')
    .transform((list) => [...new Set(list)]),
});

emailAdmin.put('/alerts', validateBody(alertsSchema), async (req, res) => {
  const alerts = await orderAlerts.save(req.body);
  res.locals.activity = { area: 'email', action: alerts.enabled ? 'set who gets new-order alerts' : 'turned new-order alerts off', item: alerts.recipients.join(', ') };
  res.json({ data: alerts });
});

const checkLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 20, message: 'Too many checks. Please wait a few minutes.' });
emailAdmin.post('/check', checkLimit, async (_req, res) => {
  const result = await checkMail();
  res.locals.activity = { area: 'email', action: `checked the email connection (${result.ok ? 'connected' : 'failed'})`, item: env.mail.host || 'not set up' };
  res.json({ data: result });
});

const testSchema = z.object({
  to: z.string().trim().toLowerCase().max(160).pipe(z.email('Please enter a valid email address.')),
  // One of the customer's emails, or the studio's own new-order alert.
  status: z.enum([...STATUSES, 'new_order_alert']).optional().default('pending'),
});
const testLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 10, message: 'Too many test emails. Please wait 10 minutes.' });

emailAdmin.post('/test', testLimit, validateBody(testSchema), async (req, res) => {
  if (!mailSettings().configured) throw HttpError.conflict('Email is not set up yet: add the SMTP settings to server/.env first.');
  const { to, status } = req.body;
  const { subject, html, text } = status === 'new_order_alert' ? await sampleAlert() : orderEmail(await sampleOrder(status), { publicUrl: env.publicUrl });
  res.locals.activity = { area: 'email', action: `sent a test email (${status})`, item: to };
  try {
    await sendMail({ to, subject: `[Test] ${subject}`, html, text, tag: `test-${status}` });
  } catch (error) {
    throw HttpError.badRequest(describeMailError(error));
  }
  res.json({ data: { sent: true, to } });
});
