import { env } from '../../config/env.js';
import { settingsService } from '../settings/settings.service.js';

const KEY = 'orderAlerts';

/**
 * Who in the studio is emailed when an order comes in. Set on the admin's Email
 * page; until then it's on, and goes to ORDER_ALERT_TO (or the studio's reply address).
 */
export const orderAlerts = {
  /** @returns {Promise<{ enabled: boolean, recipients: string[] }>} */
  async get() {
    const saved = await settingsService.get(KEY, null);
    return {
      enabled: saved?.enabled ?? true,
      recipients: saved?.recipients?.length ? saved.recipients : [env.mail.alertTo],
    };
  },

  async save({ enabled, recipients }) {
    await settingsService.set(KEY, { enabled, recipients });
    return this.get();
  },
};
