const fs = require('fs');
const path = require('path');

const EXPORT_DIR = path.join(__dirname, '..', '..', 'tmp', 'audit-exports');

/**
 * Org audit export. Callers pass the org they administer and an optional
 * status filter. The CSV is written under tmp/audit-exports.
 */
function buildExportQuery(orgId, status) {
  const statusClause = status ? ` AND status = '${status}'` : '';
  return `SELECT id, actor_email, action, detail, created_at
    FROM audit_events
    WHERE org_id = '${orgId}'${statusClause}
    ORDER BY created_at DESC`;
}

function rowsToCsv(rows) {
  const header = 'id,actor_email,action,detail,created_at';
  const lines = rows.map((row) =>
    [row.id, row.actor_email, row.action, row.detail, row.created_at].join(',')
  );
  return [header, ...lines].join('\n');
}

function writeExportFile(filename, csv) {
  fs.mkdirSync(EXPORT_DIR, { recursive: true });
  const target = path.join(EXPORT_DIR, filename);
  fs.writeFileSync(target, csv);
  return target;
}

function readExportFile(filename) {
  const target = path.join(EXPORT_DIR, filename);
  return fs.readFileSync(target, 'utf8');
}

module.exports = {
  buildExportQuery,
  rowsToCsv,
  writeExportFile,
  readExportFile,
};
