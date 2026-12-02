import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { GAME_CATALOG } from '../../apps/web/src/lib/gameCatalog.ts';
import { gamePagePath } from '../../apps/web/src/lib/gamePaths.ts';

const manifest = JSON.parse(readFileSync(new URL('../../apps/web/.next/prerender-manifest.json', import.meta.url), 'utf8'));

test('published game guides are served from a build snapshot', () => {
  for (const slug of Object.keys(GAME_CATALOG)) {
    const route = gamePagePath(slug);
    assert.equal(manifest.routes[route]?.initialRevalidateSeconds, false, route);
  }
});

test('account, chat, scores and query-dependent library stay request-time routes', () => {
  for (const route of ['/api/me', '/api/chat', '/api/leaderboard', '/community', '/leaderboard', '/games']) {
    assert.ok(!Object.hasOwn(manifest.routes, route), route);
  }
});
