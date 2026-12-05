const assert = require('node:assert/strict');
const test = require('node:test');
const { resolveAuditLogRetentionCutoff } = require('../dist/modules/audit/audit-retention');

test('the cutoff is the same moment two calendar years back', () => {
  assert.equal(
    resolveAuditLogRetentionCutoff(new Date('2026-12-05T01:50:00.000Z')).toISOString(),
    '2024-12-05T01:50:00.000Z',
  );
});

test('a leap day rolls forward to the first of March', () => {
  assert.equal(
    resolveAuditLogRetentionCutoff(new Date('2028-02-29T00:00:00.000Z')).toISOString(),
    '2026-03-01T00:00:00.000Z',
  );
});

test('a custom retention period is honoured', () => {
  assert.equal(
    resolveAuditLogRetentionCutoff(new Date('2026-12-05T00:00:00.000Z'), 1).toISOString(),
    '2025-12-05T00:00:00.000Z',
  );
});
