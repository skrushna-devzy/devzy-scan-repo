/**
 * Tell the org's webhook that an export finished or an invite was accepted.
 * The URL comes from the request so each org can point at its own receiver.
 */
async function notifyWebhook(webhookUrl, payload) {
  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return { ok: response.ok, status: response.status };
}

module.exports = { notifyWebhook };
