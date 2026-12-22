export const dynamic = 'force-dynamic';

import { fareForRoute, getFareIndex } from '@/00-required/fares.js';
import { citybusRouteStopSeq } from '@/00-required/citybus.js';
import { cache, getDirectory } from '@/lib/directory.js';
import { json } from '@/lib/http.js';

export async function GET(request) {
  try {
    const fareIndex = await getFareIndex();
    const url = new URL(request.url);
    const route = url.searchParams.get('route');
    const co = url.searchParams.get('co') || '';
    const bound = url.searchParams.get('bound') || '';
    const on = url.searchParams.get('on');
    const off = url.searchParams.get('off');
    if (route) {
      const probe = {
        route,
        co,
        bound,
        orig_tc: url.searchParams.get('orig') || '',
        dest_tc: url.searchParams.get('dest') || ''
      };
      if (String(co).toUpperCase() === 'CTB') {
        const directory = await getDirectory();
        const known = (directory.routes || []).find((row) => (
          String(row.co || '').toUpperCase() === 'CTB'
          && String(row.route) === String(route)
          && String(row.bound || 'O') === String(bound || 'O')
          && row.live_stop_count
        ));
        if (known?.live_stop_count) probe.stop_count = known.live_stop_count;
        else {
          const seq = await citybusRouteStopSeq(cache, probe).catch(() => []);
          if (seq.length) probe.stop_count = seq.length;
        }
      }
      const fare = await fareForRoute(probe, on, off);
      if (fare && String(co).toUpperCase() === 'CTB' && !probe.stop_count) {
        const times = new Set((fareIndex.get(String(route).toUpperCase()) || []).map((row) => row.journey_time_minutes).filter((value) => value != null));
        if (times.size > 1) fare.journey_time_minutes = null;
      }
      return json({
        route,
        co: co || null,
        bound: bound || null,
        on: on == null || on === '' ? null : Number(on),
        off: off == null || off === '' ? null : Number(off),
        fare,
        routes: fareIndex.size
      });
    }
    let count = 0;
    for (const rows of fareIndex.values()) count += rows.length;
    return json({ routes: count, names: fareIndex.size });
  } catch (error) {
    return json({ error: error.message, routes: 0 }, 502);
  }
}
