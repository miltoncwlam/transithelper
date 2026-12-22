import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

test('bundled GTFS snapshot is the official headway index', () => {
  const raw = JSON.parse(gunzipSync(readFileSync(new URL('../00-required/gtfs-schedule.json.gz', import.meta.url))).toString('utf8'));
  assert.equal(raw.version, 2);
  assert.ok(raw.rows.length > 1000);
  const oneA = raw.rows.find((row) => row.agency === 'KMB' && row.route === '1A');
  assert.ok(oneA);
  assert.ok(oneA.windows.length > 0);
});
