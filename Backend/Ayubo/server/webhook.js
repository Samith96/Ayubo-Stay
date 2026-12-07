const crypto = require('crypto');

// Fire-and-forget outgoing webhook. Never lets a slow receiver block a guest.
async function sendWebhook(hotel, event, data, text) {
  if (!hotel.webhookUrl) return;
  const body = JSON.stringify({ event, data, text }); // "text" makes Slack incoming webhooks work as-is
  const signature = crypto.createHmac('sha256', hotel.webhookSecret || '').update(body).digest('hex');
  try {
    await fetch(hotel.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-StayBoost-Event': event, 'X-StayBoost-Signature': `sha256=${signature}` },
      body,
      signal: AbortSignal.timeout(5000)
    });
  } catch (e) {
    console.warn('Webhook failed:', e.message);
  }
}
module.exports = { sendWebhook };
