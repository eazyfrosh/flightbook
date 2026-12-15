export function BookingReferenceSearch() {
  return <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6" aria-label="Track a saved itinerary">
    <form action="/flight-status" method="get" className="rounded-3xl border bg-brand-50/60 p-5 shadow-sm dark:border-white/10 dark:bg-white/5 sm:p-7">
      <h2 className="text-xl font-semibold">Already have a booking code?</h2><p className="mt-2 text-sm text-foreground/60">View your saved EazyTool itinerary, route and demo tracking updates.</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row"><label className="min-w-0 flex-1"><span className="sr-only">Booking code</span><input name="reference" required minLength={4} maxLength={32} placeholder="Paste your booking code" autoComplete="off" className="min-h-12 w-full rounded-xl border bg-white px-4 font-mono uppercase dark:bg-slate-900" /></label><button type="submit" className="min-h-12 rounded-xl bg-brand-600 px-6 font-semibold text-white">Track itinerary</button></div>
    </form>
  </section>;
}
