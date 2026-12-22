export const dynamic = 'force-dynamic';
export const maxDuration = 30;

import { addStops, cache, getDirectory } from '@/lib/directory.js';
import { json } from '@/lib/http.js';
import { citybusPolesNearPlaces } from '@/00-required/citybus.js';
import { lookupStopMap } from '@/00-required/stopName.js';
import { parseStopRef } from '@/00-required/topology.js';
import { expandNearbyStops } from '@/lib/stopSearch.js';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const directory = await getDirectory();
    const seeds = [];
    for (const ref of (body?.stops || []).slice(0, 24)) {
      const parsed = parseStopRef(ref);
      const hit = lookupStopMap(directory.stopMap, parsed.stop, parsed.co);
      if (hit) seeds.push(hit);
    }
    if (!seeds.length) return json({ data: [] });
    const nearby = expandNearbyStops(seeds, directory.stops, 120);
    const citybus = await citybusPolesNearPlaces(cache, directory.routes, seeds, { radius: 150 }).catch(() => []);
    if (citybus.length) addStops(citybus);
    const seen = new Set();
    const data = [];
    for (const stop of [...nearby, ...citybus]) {
      const key = `${String(stop.co || 'KMB').toUpperCase()}:${stop.stop}`;
      if (seen.has(key)) continue;
      seen.add(key);
      data.push(stop);
    }
    return json({ data });
  } catch (error) {
    return json({ error: error.message, data: [] }, 502);
  }
}
