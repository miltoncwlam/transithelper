import test from 'node:test';
import assert from 'node:assert/strict';
import { groupStopPlaces, stopMatchesQuery } from '../lib/stopSearch.js';

const areaKey = (x) => (x.name_tc || x.name_en || '').normalize('NFKC').replace(/\s*\([^)]*\)\s*/g, '').replace(/[\s–—_.,'"-]+/g, '');

test('尖沙咀碼頭總站 matches the KMB terminus name', () => {
  const stop = { name_tc: '尖沙咀碼頭,海港城', name_en: 'STAR FERRY, HARBOUR CITY', co: 'KMB' };
  assert.equal(stopMatchesQuery(stop, '尖沙咀碼頭'), true);
  assert.equal(stopMatchesQuery(stop, '尖沙咀碼頭總站'), true);
  assert.equal(stopMatchesQuery(stop, '采頤花園'), false);
});

test('a nearby Citybus pole joins the KMB terminus group', () => {
  const rows = [
    { stop: 'K1', co: 'KMB', name_tc: '尖沙咀碼頭,海港城', lat: 22.293816, long: 114.168797 },
    { stop: '001234', co: 'CTB', name_tc: '尖沙咀碼頭', lat: 22.293900, long: 114.168850 },
    { stop: 'K2', co: 'KMB', name_tc: '采頤花園', lat: 22.331, long: 114.200 }
  ];
  const groups = groupStopPlaces(rows.filter((row) => stopMatchesQuery(row, '尖沙咀碼頭')), areaKey);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].stops.map((row) => row.co).sort(), ['CTB', 'KMB']);
});

test('尖沙咀碼頭 also matches the Citybus pier name 尖沙咀 (天星碼頭)', () => {
  const stop = { name_tc: '尖沙咀 (天星碼頭)', name_en: 'Tsim Sha Tsui (Star Ferry)', co: 'CTB' };
  assert.equal(stopMatchesQuery(stop, '尖沙咀碼頭'), true);
  assert.equal(stopMatchesQuery(stop, '尖沙咀碼頭總站'), true);
  assert.equal(stopMatchesQuery({ name_tc: '中環 (天星碼頭)' }, '尖沙咀碼頭'), false);
});

test('the Citybus pier pole merges with the KMB terminus', () => {
  const rows = [
    { stop: 'K1', co: 'KMB', name_tc: '尖沙咀碼頭,海港城', lat: 22.294304, long: 114.169112 },
    { stop: '001588', co: 'CTB', name_tc: '尖沙咀 (天星碼頭)', lat: 22.294426, long: 114.169194 }
  ];
  const groups = groupStopPlaces(rows, areaKey);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].stops.length, 2);
});
