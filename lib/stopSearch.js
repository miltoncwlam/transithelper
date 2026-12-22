/** Planner stop search. 總站 is how people name a terminus; operator names often omit it. */

export function stopQueryKey(value) {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/巴士總站|總站|bus terminus|terminus/g, '')
    .replace(/[\s–—_.,'"()-]+/g, '');
}

function pierQueryMatch(name, query) {
  if (!query.endsWith('碼頭') || query.length < 4) return false;
  const place = query.slice(0, -2);
  return place.length >= 2 && name.includes(place) && name.includes('碼頭');
}

export function stopMatchesQuery(stop, query) {
  const q = stopQueryKey(query);
  if (q.length < 2) return false;
  const names = [stop?.name_tc, stop?.name_en, stop?.zh, stop?.en].map(stopQueryKey).filter(Boolean);
  return names.some((name) => name.includes(q) || pierQueryMatch(name, q));
}

function metresBetween(a, b) {
  const lat1 = Number(a?.lat);
  const lng1 = Number(a?.long ?? a?.lng);
  const lat2 = Number(b?.lat);
  const lng2 = Number(b?.long ?? b?.lng);
  if (![lat1, lng1, lat2, lng2].every(Number.isFinite)) return Infinity;
  const toRad = (n) => (n * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function placeCore(stop) {
  return stopQueryKey(stop?.name_tc || stop?.name_en || '');
}

function sharedPrefix(left, right) {
  const n = Math.min(left.length, right.length);
  let i = 0;
  while (i < n && left[i] === right[i]) i += 1;
  return i;
}

function sameTerminus(a, b) {
  const left = placeCore(a);
  const right = placeCore(b);
  if (!left || !right) return false;
  if (left === right) return true;
  if (metresBetween(a, b) > 120) return false;
  const shorter = left.length <= right.length ? left : right;
  const longer = left.length <= right.length ? right : left;
  if (shorter.length >= 4 && longer.includes(shorter)) return true;
  // 尖沙咀碼頭,海港城 and 尖沙咀 (天星碼頭) are the same pier under different operator names.
  return sharedPrefix(left, right) >= 3 && (left.includes('碼頭') || right.includes('碼頭') || left.includes('pier') || right.includes('pier'));
}

export function expandNearbyStops(seeds, allStops, radius = 120) {
  const out = [];
  const seen = new Set();
  const add = (stop) => {
    if (!stop?.stop) return;
    const key = `${String(stop.co || 'KMB').toUpperCase()}:${stop.stop}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(stop);
  };
  for (const seed of seeds || []) add(seed);
  for (const seed of seeds || []) {
    for (const stop of allStops || []) {
      if (metresBetween(seed, stop) <= radius) add(stop);
    }
  }
  return out;
}

/** Group poles that share a name, then fold in a nearby pole whose name is the same place. */
export function groupStopPlaces(rows, areaKey) {
  const groups = [];
  for (const stop of rows || []) {
    const key = areaKey(stop);
    let group = groups.find((item) => item.key === key);
    if (!group) {
      group = { key, stops: [] };
      groups.push(group);
    }
    group.stops.push(stop);
  }
  const merged = [];
  for (const group of groups) {
    const host = merged.find((item) => item.stops.some((stop) => group.stops.some((other) => sameTerminus(stop, other))));
    if (host) host.stops.push(...group.stops);
    else merged.push({ key: group.key, stops: [...group.stops] });
  }
  return merged;
}
