import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';
function load(path, dependencies = {}, globals = {}) {
  const exports = {};
  runInNewContext(ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText,
    { exports, Date, Request, Response, URL, AbortSignal, console, process: { env: {} }, require: name => dependencies[name] ?? {}, ...globals });
  return exports;
}
const helper = load('../src/lib/demo-tracking.ts');
const record = { bookingReference: 'DEMO123', status: 'confirmed', passengers: [{ email: 'private@example.test' }], verificationToken: 'private-token', totalPrice: 500,
  flights: [{ id: 'demo-flight', cabin: 'business', stops: 0, totalDurationMinutes: 120, price: 500, segments: [{ id: 'leg', originCode: 'LOS', destinationCode: 'LHR', flightNumber: 'DE101', departureTime: '2026-12-20T10:00:00Z', arrivalTime: '2026-12-20T12:00:00Z', durationMinutes: 120, aircraft: 'Demo aircraft', airline: { id: 'demo', code: 'DE', name: 'Demo Airline' } }] }] };
test('public proxy checks the authoritative reference, uses no-store and strips private fields', async () => {
  let status = 200, body = { booking: record }, fail = false, requests = 0;
  const route = load('../src/app/api/itinerary-status/route.ts', { 'next/server': { NextResponse: Response }, '@/lib/demo-tracking': helper }, {
    fetch: async (url, options) => {
      requests++; assert.equal(url.origin, 'https://www.eazytool.app');
      assert.equal(url.pathname, '/api/airline/bookings/status');
      assert.equal(url.searchParams.get('reference'), 'DEMO123');
      assert.equal(options.cache, 'no-store'); assert.equal(options.redirect, 'error');
      if (fail) throw new Error('Timeout with sensitive upstream info');
      return Response.json(body, { status });
    },
  });
  const get = ref => route.GET(new Request('https://skybookinc.app/api/itinerary-status?reference=' + ref));
  const response = await get('demo123');
  assert.equal(response.status, 200); assert.match(response.headers.get('Cache-Control'), /no-store/);
  const json = await response.text();
  assert.match(json, /DE101/); assert.match(json, /business/);
  for (const secret of ['private@example.test', 'private-token', 'passengers', 'totalPrice', '"price"']) assert.ok(!json.includes(secret), secret);
  assert.equal((await get('bad!')).status, 400); assert.equal(requests, 1);
  status = 404; assert.equal((await get('DEMO123')).status, 404);
  status = 503; assert.equal((await get('DEMO123')).status, 503);
  status = 200; body = { booking: { ...record, bookingReference: 'OTHER' } }; assert.equal((await get('DEMO123')).status, 502);
  body = { booking: { ...record, flights: [] } }; assert.equal((await get('DEMO123')).status, 502);
  const malformed = structuredClone(record); malformed.flights[0].segments[0].departureTime = 'invalid';
  body = { booking: malformed }; assert.equal((await get('DEMO123')).status, 502);
  fail = true; const timeout = await get('DEMO123'); assert.equal(timeout.status, 502); assert.ok(!(await timeout.text()).includes('sensitive'));
});
test('EazyTool wins over stale native records; upstream errors cannot masquerade as old data', async () => {
  let upstream = record, fail = false, reads = 0;
  const service = load('../src/lib/services/bookings.ts', {
    '@/lib/demo-tracking': helper,
    '@/lib/services/eazytools-verification': { getEazyToolsBookingStatus: async () => { if (fail) throw new Error('Unavailable'); return upstream; } },
    '@/lib/services/store': { getOne: async () => { reads++; return { ...record, flights: [{ ...record.flights[0], cabin: 'economy' }] }; } },
  });
  assert.equal((await service.findBookingStatusByReference('DEMO123')).flights[0].cabin, 'business'); assert.equal(reads, 0);
  fail = true; await assert.rejects(service.findBookingStatusByReference('DEMO123')); assert.equal(reads, 0);
  fail = false; upstream = null; assert.equal((await service.findBookingStatusByReference('DEMO123')).flights[0].cabin, 'economy'); assert.equal(reads, 1);
});
