import test from 'node:test';
import assert from 'node:assert/strict';
import { fareFields, lookupFare, sectionFareHkd } from '../00-required/fares.js';

function row1A() {
  const lanes = [];
  for (let on = 1; on <= 34; on += 1) {
    const lane = [];
    for (let off = on + 1; off <= 34; off += 1) {
      lane.push(on >= 16 ? 6.7 : 8.2);
    }
    lanes.push(lane);
  }
  return {
    route_name: '1A',
    company_code: 'KMB',
    bound: 'O',
    full_fare_hkd: 8.2,
    stop_count: 34,
    section_fares: lanes
  };
}

test('1A from Rhythm Garden to the KMB terminus uses the published section, not the full fare', () => {
  const row = row1A();
  assert.equal(sectionFareHkd(row, 17, 34), 6.7);
  assert.equal(sectionFareHkd(row, 17, 35), 6.7);
  const fields = fareFields(row, { on_seq: 17, off_seq: 35 });
  assert.equal(fields.section_fare_hkd, 6.7);
  assert.equal(fields.full_fare_hkd, 8.2);
});

test('962 inbound uses the live stop count when two published times exist', () => {
  const index = new Map([['962', [
    { route_name: '962', company_code: 'CTB', bound: 'I', orig_zh: '銅鑼灣(摩頓台)', dest_zh: '屯門(龍門居)', journey_time_minutes: 126, full_fare_hkd: 24.2, stop_count: 36 },
    { route_name: '962', company_code: 'CTB', bound: 'O', orig_zh: '銅鑼灣(摩頓台)', dest_zh: '屯門(龍門居)(經掃管笏)', journey_time_minutes: 136, full_fare_hkd: 24.2, stop_count: 42 }
  ]]]);
  const picked = lookupFare(index, {
    route: '962',
    co: 'CTB',
    bound: 'I',
    orig_tc: '銅鑼灣 (摩頓台)',
    dest_tc: '屯門 (龍門居)',
    stop_count: 41
  });
  assert.equal(picked.journey_time_minutes, 136);
  assert.equal(picked.full_fare_hkd, 24.2);
});

test('a missing middle section stays empty', () => {
  const row = row1A();
  row.section_fares[16][2] = null;
  assert.equal(sectionFareHkd(row, 17, 20), null);
});
