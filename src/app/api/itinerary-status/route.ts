import { NextResponse } from "next/server";
import { publicBookingStatus } from "@/lib/demo-tracking";
import type { BookingStatusSummary } from "@/types";

const headers = { "Cache-Control": "no-store, max-age=0" };
export async function GET(request: Request) {
  const reference = (new URL(request.url).searchParams.get('reference') ?? '').trim().toUpperCase();
  if (!/^[A-Z0-9-]{4,32}$/.test(reference)) return NextResponse.json({ error: 'Enter a valid booking code.' }, { status: 400, headers });
  try {
    const origin = new URL(process.env.EAZYTOOLS_ORIGIN || 'https://www.eazytool.app');
    if (origin.username || origin.password || (origin.protocol !== 'https:' && !(origin.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(origin.hostname)))) throw new Error('Invalid origin configuration');
    const url = new URL('/api/airline/bookings/status', origin.origin); url.searchParams.set('reference', reference);
    const response = await fetch(url, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000) });
    if (response.status === 404) return NextResponse.json({ error: 'Booking not found.' }, { status: 404, headers });
    if (!response.ok) return NextResponse.json({ error: 'Tracking is temporarily unavailable.' }, { status: 503, headers });
    const data = await response.json() as { booking?: BookingStatusSummary };
    const booking = data.booking;
    if (!booking || booking.bookingReference !== reference || !Array.isArray(booking.flights) || !booking.flights.length || booking.flights.length > 10 || booking.flights.some(flight => !Array.isArray(flight.segments) || !flight.segments.length || flight.segments.length > 10)) throw new Error('Invalid tracking response');
    if (booking.boardingTime && !Number.isFinite(Date.parse(booking.boardingTime))) throw new Error('Invalid boarding time');
    for (const flight of booking.flights) {
      if (!['economy', 'premium_economy', 'business', 'first'].includes(flight.cabin) || !Number.isFinite(flight.totalDurationMinutes)) throw new Error('Invalid flight details');
      for (const segment of flight.segments) {
        if (![segment.flightNumber, segment.originCode, segment.destinationCode, segment.airline?.name, segment.airline?.code].every(value => typeof value === 'string' && value.length > 0 && value.length <= 200) || !Number.isFinite(Date.parse(segment.departureTime)) || !Number.isFinite(Date.parse(segment.arrivalTime)) || Date.parse(segment.arrivalTime) <= Date.parse(segment.departureTime)) throw new Error('Invalid flight leg');
      }
    }
    return NextResponse.json({ booking: publicBookingStatus(booking) }, { headers });
  } catch {
    return NextResponse.json({ error: 'Tracking is temporarily unavailable. Please try again.' }, { status: 502, headers });
  }
}
