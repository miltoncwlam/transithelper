import test from 'node:test';
import assert from 'node:assert/strict';
import { gmbLookupTargets } from '../00-required/gmb.js';

test('a minibus code missing from the cached index still asks every region', () => {
  const jobs = [
    { region: 'HKI', code: '1' },
    { region: 'KLN', code: '2' }
  ];
  const targets = gmbLookupTargets(jobs, '811');
  assert.deepEqual(targets.map((row) => row.region).sort(), ['HKI', 'KLN', 'NT']);
  assert.ok(targets.every((row) => row.code === '811'));
});

test('a listed minibus code stays on the regions that publish it', () => {
  const jobs = [
    { region: 'NT', code: '811' },
    { region: 'HKI', code: '1' }
  ];
  assert.deepEqual(gmbLookupTargets(jobs, '811'), [{ region: 'NT', code: '811' }]);
});
