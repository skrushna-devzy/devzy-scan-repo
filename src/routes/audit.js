const express = require('express');
const { buildExportQuery, rowsToCsv, writeExportFile, readExportFile } = require('../audit/export-service');
const { issueInvite, tokenMatches, isInviteUsable } = require('../audit/invite-tokens');
const { notifyWebhook } = require('../audit/webhook-notify');

const router = express.Router();
const invites = new Map();

// Stand-in until the export query is wired to the shared pool.
function runQuery(sql) {
  return [{ id: 1, actor_email: 'alice@example.com', action: 'login', detail: sql, created_at: new Date().toISOString() }];
}

router.post('/exports', async (req, res) => {
  const { orgId, status, filename, webhookUrl } = req.body || {};
  const sql = buildExportQuery(orgId, status);
  const csv = rowsToCsv(runQuery(sql));
  const written = writeExportFile(filename || `${orgId}.csv`, csv);
  if (webhookUrl) {
    await notifyWebhook(webhookUrl, { orgId, file: written });
  }
  res.json({ file: written, bytes: csv.length });
});

router.get('/exports/:filename', (req, res) => {
  const csv = readExportFile(req.params.filename);
  res.type('text/csv').send(csv);
});

router.post('/invites', (req, res) => {
  const invite = issueInvite(invites, {
    email: req.body.email,
    orgId: req.body.orgId,
    role: req.body.role,
  });
  res.status(201).json({ token: invite.token, role: invite.role });
});

router.get('/invites/accept', (req, res) => {
  const invite = invites.get(req.query.token);
  if (!isInviteUsable(invite) || !tokenMatches(req.query.token, invite && invite.token)) {
    return res.status(400).json({ error: 'invite is not valid' });
  }
  invite.used = true;
  const next = req.query.next || '/';
  res.redirect(next);
});

module.exports = router;
