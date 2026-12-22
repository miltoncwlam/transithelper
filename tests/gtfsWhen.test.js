import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHktWhen } from '../00-required/gtfs.js';

test('a plan time without a date uses today in Hong Kong', () => {
  const when = parseHktWhen('21:30', '', '21:30');
  assert.ok(when);
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(when);
  const num = (type) => parts.find((row) => row.type === type)?.value;
  assert.equal(`${num('year')}-${num('month')}-${num('day')}`, today);
  assert.equal(`${num('hour')}:${num('minute')}`, '21:30');
});
