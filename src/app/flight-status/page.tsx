"use client";
import { TrackingLookup } from "@/components/booking/tracking-lookup";
import { findBookingStatusByReference } from "@/lib/services/bookings";
export default function FlightStatusPage() { return <TrackingLookup lookup={findBookingStatusByReference} />; }