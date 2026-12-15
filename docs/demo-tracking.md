# EazyTool itinerary tracking

The homepage booking-code form and `/flight-status?reference=CODE` display the matching saved EazyTool itinerary. Tracking is explicitly a simulation. The itinerary supplies the airline, flight number, route, cabin, dates and times. Position/status updates are edited by the itinerary owner in EazyTool, not by public SkyBook visitors.

`GET /api/itinerary-status` proxies the privacy-limited EazyTool status endpoint. It uses request timeouts and no-store responses, validates the reference and flight details, and excludes passenger/contact, account, fare and verification-token fields. Only an explicit EazyTool 404 permits the existing native SkyBook lookup; an outage must not substitute an old mirror. The page refreshes every 30 seconds while visible and includes a manual Refresh button.

Deploy this application together with the corresponding EazyTool tracking changes. No new API key is needed. The optional **server-only** `EAZYTOOLS_ORIGIN` environment variable defaults to `https://www.eazytool.app`. The separate existing `NEXT_PUBLIC_EAZYTOOLS_ORIGIN` remains available for QR verification links. Never put credentials in either origin value.

Run `node --test tests/itinerary-status.test.mjs` and `npm run build`. The paired EazyTool repository also contains `tests/flight-demo-tracking-ui.mjs`, which uses two local production servers and a fictional backend. It checks owner editing, lookup, mobile/desktop layouts, stale-position invalidation, automatic refresh and failure handling without touching customer data. The redesigned route panel uses a local SVG illustration and a visible **Sample tracking** label; it does not load an external map. The editor no longer includes latitude, longitude or altitude controls.
