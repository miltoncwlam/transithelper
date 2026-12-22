import test from 'node:test';
import assert from 'node:assert/strict';
import { createCache } from '../00-required/cache.js';
import { citybusPolesNearPlaces } from '../00-required/citybus.js';

test('Citybus pier pole is found beside the KMB 尖沙咀碼頭 stops', async () => {
  const cache = createCache();
  cache.set('ctb:/route-stop/CTB/N21/outbound', [
    { stop: '001588', seq: 1 },
    { stop: '001837', seq: 40 }
  ], 60_000);
  cache.set('ctb:/stop/001588', {
    stop: '001588',
    name_tc: '尖沙咀 (天星碼頭)',
    name_en: 'Tsim Sha Tsui (Star Ferry)',
    lat: 22.294426,
    long: 114.169194
  }, 60_000);
  cache.set('ctb:/stop/001837', {
    stop: '001837',
    name_tc: '機場 (地面運輸中心)',
    name_en: 'Airport (Ground Transportation Centre)',
    lat: 22.314155,
    long: 113.936907
  }, 60_000);
  const found = await citybusPolesNearPlaces(
    cache,
    [{ co: 'CTB', route: 'N21', bound: 'O', orig_tc: '尖沙咀 (天星碼頭)', dest_tc: '機場 (地面運輸中心)' }],
    [{ co: 'KMB', stop: 'K1', name_tc: '尖沙咀碼頭,海港城', lat: 22.294304, long: 114.169112 }],
    { radius: 150 }
  );
  assert.equal(found.length, 1);
  assert.equal(found[0].stop, '001588');
  assert.equal(found[0].name_tc, '尖沙咀 (天星碼頭)');
});
