# WebGameArena Analytics

## Deployment

1. Keep the Cloudflare **build** variable `NEXT_PUBLIC_GA4_ENABLED=true`. The public stream is `G-SVTR9HMDJ2`. Keep enhanced measurement and advertising features off. Do not change advertising flags or ArenaXp.
2. Set `WGA_ANALYTICS_OWNER_ID` on the WebGameArena Worker to the internal ID of the existing owner account. While signed in as owner, use only the user.id field from /api/me. Do not use the email, password or cookie. An absent value denies access.
3. For site traffic set `WGA_TRAFFIC_ZONE` to the webgamearena.com zone ID and `WGA_TRAFFIC_TOKEN` to a Worker secret with Zone Analytics Read for that zone alone. Never prefix these with NEXT_PUBLIC or commit them. Without this connection, the traffic panel reports unavailable and game totals still work.
4. Deploy with the checked-in Wrangler configuration including the additive wga-metrics-v1 migration, GAME_TOTALS and METRIC_LIMIT. Do not replace the existing room binding. No Neon schema changes are needed.
5. Check /studio/analytics in signed-out, ordinary and owner sessions. Only the owner should see totals. Verify private, no-store headers. Compare Today, 7 days and 30 days against the same UTC periods in Cloudflare. Page views and unique IPs include automated traffic.
6. On a public page verify no Google tag or /api/metrics POST before opt-in or after declining. With a consenting adult, allow analytics and launch a game in a new tab. Leave the site tab open. Look for page_view, game_launch, game_start on first input and game_time after 15 active seconds in GA4 Realtime. Check successful POSTs (204), time pausing in background, withdrawal and the owner report. The local tests simulate Google delivery only.
7. To stop new collection, rebuild with NEXT_PUBLIC_GA4_ENABLED=false. To disable reporting access remove the owner setting. Preserve existing Durable Object migrations.

## Interpretation

One opt-in is one consenting visit. The site does not assign a persistent player identifier for this counter. Menu input can count as a start. Time stops after 30 seconds of inactivity and may be lost if the original tab is closed or suspended. Direct game links, unmeasured routes, embedded games and unsupported browsers can be absent. Counts are directional and subject to client error or manipulation. Do not use them for rewards, rankings or billing.

Run `node --test scripts/analytics.test.mjs` on Node 24. The loopback-only fixture `node scripts/analytics-preview.cjs` uses fake authorization and in-memory data at /report and phone frames at /phone. Never deploy the fixture.
