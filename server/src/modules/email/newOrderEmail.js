import { absolute, C, capital, card, DISPLAY, emailPage, esc, FONT, framed, frameName, heading, pictureOf, rs } from './orderEmail.js';

/**
 * The studio's email when an order comes in: what it's worth, who it's from,
 * what to make and where it goes, with one-tap buttons to open it in the admin,
 * WhatsApp the customer or call them. Same design pieces (and the same rules
 * for email apps) as the customers' order emails.
 */

const when = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Karachi' });
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Karachi' });

const PAYMENT = {
  cod: { label: 'Cash on delivery', short: 'Cash' },
  bank: { label: 'Bank transfer, JazzCash or Easypaisa (send the details on WhatsApp)', short: 'Transfer' },
};

/** A phone number as WhatsApp and tel: links need it: 0323 5992853 → 923235992853. */
export function internationalPhone(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  return digits.length === 10 && digits.startsWith('3') ? `92${digits}` : digits;
}

const heroButton = (href, label, { solid = false } = {}) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="border-radius:999px;background:${solid ? C.gold : '#343c20'};"><a href="${esc(href)}" class="btn" style="display:block;padding:16px 10px;font-family:${FONT};font-size:15px;font-weight:800;color:${solid ? C.ink : C.cream};text-decoration:none;border-radius:999px;white-space:nowrap;">${label}</a></td></tr></table>`;

const fact = (label, value) =>
  `<td width="33%" valign="top" style="padding:14px 8px 14px 14px;font-family:${FONT};"><p style="margin:0;font-size:12px;font-weight:700;color:#b9bda6;">${label}</p><p style="margin:3px 0 0;font-size:16px;font-weight:800;color:#ffffff;">${value}</p></td>`;

const CSS = `  @media (max-width: 620px) {
    .stack { display: block !important; width: 100% !important; box-sizing: border-box; padding-left: 0 !important; padding-right: 0 !important; }
    .stack-art { padding-top: 26px !important; }
    .total { font-size: 46px !important; }
  }
`;

/**
 * @param {Record<string, any>} order the stored order
 * @param {{ publicUrl: string, adminUrl: string }} options
 * @returns {{ subject: string, html: string, text: string }}
 */
export function newOrderEmail(order, { publicUrl, adminUrl }) {
  const customer = order.customer ?? {};
  const first = String(customer.name ?? '').trim().split(/\s+/)[0] || 'there';
  const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const piecesLabel = `${pieces} ${pieces === 1 ? 'piece' : 'pieces'}`;
  const payment = PAYMENT[order.paymentMethod] ?? PAYMENT.cod;
  const placed = new Date(order.createdAt);
  const deliverBy = day.format(new Date(placed.getTime() + 10 * 86_400_000));
  const phone = internationalPhone(customer.phone);
  const orderUrl = `${adminUrl}/orders/${encodeURIComponent(order.id)}`;
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(`Assalam o Alaikum ${first}, this is Zauq Frames. Thank you for your order ${order.id} (${piecesLabel}, ${rs(order.total)}). Shall we confirm it?`)}`;
  const callUrl = `tel:+${phone}`;
  const who = [customer.name, customer.city].filter(Boolean).join(', ');
  const subject = `New order: ${rs(order.total)} from ${who} · ${order.id}`;
  const hero = order.items.find((item) => pictureOf(item));

  const heroCard = `<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="rise" style="background:${C.hero};background-image:radial-gradient(120% 70% at 50% 0%, #2f3a17 0%, ${C.hero} 70%);border-radius:28px;"><tr><td class="pad-lg" style="padding:38px 40px 36px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle" class="stack" style="padding-right:18px;font-family:${FONT};">
          <p style="margin:0;font-size:14px;font-weight:700;color:${C.cream};"><span class="pulse" style="display:inline-block;width:9px;height:9px;margin-right:9px;border-radius:50%;background:#9fc25a;vertical-align:1px;"></span>New order, ${esc(when.format(placed))}</p>
          <h1 class="total" style="margin:14px 0 0;font-family:${DISPLAY};font-size:54px;line-height:1;font-weight:800;letter-spacing:-0.03em;color:#ffffff;">${esc(rs(order.total))}</h1>
          <p style="margin:14px 0 0;font-size:19px;line-height:1.35;font-weight:700;color:${C.gold};">${esc(who)}</p>
          <p style="margin:4px 0 0;font-size:14px;color:#b9bda6;">${esc(order.id)}</p>
        </td>
        ${hero ? `<td valign="middle" align="center" width="208" class="stack stack-art"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#4a5629;border-radius:20px;"><tr><td align="center" style="padding:26px 16px 30px;"><div class="hang" style="display:inline-block;">${framed(absolute(publicUrl, pictureOf(hero)), { width: hero.orientation === 'landscape' ? 154 : 112, orientation: hero.orientation, mat: hero.mat, finish: hero.finish, sizeId: hero.sizeId, style: hero.style })}</div></td></tr></table></td>` : ''}
      </tr></table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;background:#2a3119;border-radius:18px;"><tr>${fact('To make', piecesLabel)}${fact('Payment', payment.short)}${fact('Deliver by', esc(deliverBy))}</tr></table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;">
        <tr><td colspan="2">${heroButton(orderUrl, 'Open the order', { solid: true })}</td></tr>
        <tr><td width="50%" style="padding:10px 5px 0 0;">${heroButton(whatsappUrl, 'WhatsApp')}</td><td width="50%" style="padding:10px 0 0 5px;">${heroButton(callUrl, 'Call')}</td></tr>
      </table>
    </td></tr></table></td></tr>`;

  const itemRows = order.items
    .map((item, index) => {
      const picture = pictureOf(item);
      const border = index === order.items.length - 1 ? '' : `border-bottom:1px solid ${C.line};`;
      const details = [item.orientation === 'landscape' ? 'Landscape' : 'Portrait', item.mat === 'white' ? 'White mat' : 'No mat', capital(frameName(item))].filter(Boolean).join(', ');
      const photo = item.photoUrl ? `<p style="margin:6px 0 0;font-size:14px;"><a href="${esc(absolute(publicUrl, item.photoUrl))}" style="color:${C.olive};font-weight:800;">Open the customer’s photo</a></p>` : '';
      return `<tr>
        <td width="104" valign="middle" style="padding:14px 16px 14px 0;${border}">${picture ? framed(absolute(publicUrl, picture), { width: item.orientation === 'landscape' ? 88 : 68, orientation: item.orientation, mat: item.mat, finish: item.finish, sizeId: item.sizeId, style: item.style }) : ''}</td>
        <td valign="middle" style="padding:14px 0;${border}font-family:${FONT};">
          <p style="margin:0;font-size:16px;font-weight:800;color:${C.ink};">${esc(item.name)}</p>
          <p style="margin:4px 0 0;font-size:15px;font-weight:800;color:${C.olive};">${esc(item.label)}, qty ${esc(item.quantity)}</p>
          <p style="margin:4px 0 0;font-size:14px;line-height:1.45;color:${C.muted};">${esc(details)}</p>
          ${photo}
        </td>
        <td valign="middle" align="right" style="padding:14px 0 14px 10px;${border}font-family:${FONT};font-size:15px;font-weight:800;color:${C.ink};white-space:nowrap;">${esc(rs(item.lineTotal))}</td>
      </tr>`;
    })
    .join('');
  const sum = (label, value, strong = false) =>
    `<tr><td style="padding:${strong ? 10 : 5}px 0 0;font-family:${FONT};font-size:${strong ? 16 : 14}px;font-weight:${strong ? 800 : 600};color:${strong ? C.ink : C.muted};">${label}</td><td align="right" style="padding:${strong ? 10 : 5}px 0 0;font-family:${FONT};font-size:${strong ? 19 : 14}px;font-weight:800;color:${C.ink};white-space:nowrap;">${esc(value)}</td></tr>`;
  const toMake = card(
    `${heading('What to make')}
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${itemRows}</table>
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;border-top:1px solid ${C.line};"><tr><td colspan="2" height="8"></td></tr>
       ${sum('Subtotal', rs(order.subtotal))}${sum('Delivery', rs(order.deliveryFee))}${sum('Total', rs(order.total), true)}
     </table>
     <p style="margin:16px 0 0;font-family:${FONT};font-size:14px;line-height:1.5;color:${C.muted};"><strong style="color:${C.ink};">Payment:</strong> ${esc(payment.label)}</p>`,
  );

  const note = customer.notes
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;"><tr><td style="background:#fdf3d9;border-radius:16px;padding:16px 18px;font-family:${FONT};font-size:15px;line-height:1.5;color:${C.ink};"><strong style="font-weight:800;">Note from ${esc(first)}</strong><br>${esc(customer.notes).replace(/\r?\n/g, '<br>')}</td></tr></table>`
    : '';
  const deliverTo = card(
    `${heading('Deliver to')}
     <p style="margin:0;font-family:${FONT};font-size:16px;line-height:1.6;color:${C.ink};"><strong>${esc(customer.name)}</strong><br>${esc(customer.address)}<br>${esc(customer.city)}</p>
     <p style="margin:12px 0 0;font-family:${FONT};font-size:15px;line-height:1.7;"><a href="${esc(callUrl)}" style="color:${C.olive};font-weight:800;text-decoration:none;">${esc(customer.phone)}</a>${customer.email ? `<br><a href="mailto:${esc(customer.email)}" style="color:${C.olive};font-weight:800;text-decoration:none;">${esc(customer.email)}</a>` : ''}</p>
     ${note}`,
    { cls: 'rise d3' },
  );

  const next = `<tr><td class="rise d4" style="padding-top:16px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.tint};border-radius:24px;"><tr><td class="pad" style="padding:22px 28px;font-family:${FONT};font-size:15px;line-height:1.6;color:${C.ink};"><strong style="font-weight:800;">Next:</strong> confirm the details with ${esc(first)}, then set the order to <strong style="font-weight:800;">Confirmed</strong> in the admin. The customer gets their confirmation email automatically.</td></tr></table></td></tr>`;

  const footer = `<tr><td align="center" style="padding:24px 24px 8px;font-family:${FONT};font-size:13px;line-height:1.7;color:${C.muted};">New order alerts for the studio. Change who gets them in the <a href="${esc(`${adminUrl}/email`)}" style="color:${C.olive};font-weight:700;">admin, under Email</a>.</td></tr>`;

  const html = emailPage({
    subject,
    preheader: `${piecesLabel}: ${order.items.map((item) => item.name).join(', ')}. ${payment.short === 'Cash' ? 'Cash on delivery' : 'Pays by transfer'}.`,
    rows: [heroCard, toMake, deliverTo, next, footer].join('\n      '),
    css: CSS,
  });

  const text = [
    `New order ${order.id}: ${rs(order.total)}`,
    `${who} (${when.format(placed)})`,
    '',
    'What to make',
    ...order.items.map((item) => `• ${item.name}, ${item.label}, qty ${item.quantity}, ${frameName(item)}, ${item.mat === 'white' ? 'white mat' : 'no mat'}: ${rs(item.lineTotal)}${item.photoUrl ? `\n  Photo: ${absolute(publicUrl, item.photoUrl)}` : ''}`),
    `Subtotal ${rs(order.subtotal)}, delivery ${rs(order.deliveryFee)}, total ${rs(order.total)}`,
    `Payment: ${payment.label}`,
    '',
    'Deliver to',
    [customer.name, customer.address, customer.city, customer.phone, customer.email].filter(Boolean).join('\n'),
    ...(customer.notes ? ['', `Note: ${customer.notes}`] : []),
    '',
    `Open the order: ${orderUrl}`,
    `WhatsApp: https://wa.me/${phone}`,
  ].join('\n');

  return { subject, html, text };
}
