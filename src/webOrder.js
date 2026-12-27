// Order website e pathano — qalbithread.netlify.app
// WEBSITE_ORDER_API env thakle POST /order, na thakle orders.json + WhatsApp notify link
const fs = require('fs'); const path = require('path');
const SITE = 'qalbithread.netlify.app';
const WA = '01705472209';

function buildOrderPayload(order = {}, account = {}) {
  const qty = Math.max(1, parseInt(order.qty, 10) || 1);
  const price = Number(order.price) || 0;
  const delivery = Number(order.delivery) || 0;
  return {
    source: 'qalbi-agent',
    website: account.website || SITE,
    accountId: account.id || null,
    platform: account.platform || null,
    customer: { nam: order.nam || '', thikana: order.thikana || '', mobile: order.mobile || '' },
    items: [{ dress: order.dress || order.product || '', colour: order.colour || '', qty, price }],
    delivery, total: Number(order.total) || price * qty + delivery,
    payment: 'COD', parcelCheck: true, status: order.status || 'pending',
    time: order.time || new Date().toISOString(),
  };
}
function waNotifyLink(payload) {
  const c = payload.customer, i = payload.items[0];
  const msg = `Notun order (agent)\nNam: ${c.nam}\nThikana: ${c.thikana}\nMobile: ${c.mobile}\nDress: ${i.dress} ${i.colour} x${i.qty}\nDelivery: ${payload.delivery}\nTotal: ${payload.total} taka (COD)`;
  return `https://wa.me/88${WA}?text=${encodeURIComponent(msg)}`;
}
function saveFallback(payload, file) {
  const f = file || path.join(__dirname, '..', 'data', 'orders.json');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const list = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : [];
  list.push(payload); fs.writeFileSync(f, JSON.stringify(list, null, 2));
  return f;
}
// fetchImpl inject kora jay test er jonno; dryRun hole real POST hobe na
async function submitOrder(order, account = {}, opts = {}) {
  const payload = buildOrderPayload(order, account);
  const api = opts.api || process.env.WEBSITE_ORDER_API || account.websiteOrderApi || '';
  const notify = waNotifyLink(payload);
  if (!api || opts.dryRun) {
    const savedTo = opts.noSave ? null : saveFallback(payload, opts.file);
    return { ok: true, mode: 'fallback', payload, savedTo, waNotifyLink: notify };
  }
  const doFetch = opts.fetchImpl || fetch;
  try {
    const res = await doFetch(api.replace(/\/$/, '') + '/order', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('website order failed: ' + res.status);
    return { ok: true, mode: 'website', payload, waNotifyLink: notify };
  } catch (e) { // website down holeo order harabe na
    const savedTo = opts.noSave ? null : saveFallback(payload, opts.file);
    return { ok: false, mode: 'fallback', error: String(e.message || e), payload, savedTo, waNotifyLink: notify };
  }
}
module.exports = { buildOrderPayload, submitOrder, waNotifyLink, SITE, WA };
