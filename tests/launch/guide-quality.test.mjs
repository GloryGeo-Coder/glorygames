import assert from 'node:assert/strict';
import test from 'node:test';
import { GAME_EDITORIALS } from '../../apps/web/src/content/gameEditorials.ts';

test('each published game has its own first objective, practical advice and save guidance', () => {
  const used = new Set();
  for (const [slug, guide] of Object.entries(GAME_EDITORIALS)) {
    for (const value of [guide.opening.objective, guide.opening.tip, guide.opening.save, ...guide.tips]) {
      const line = value.trim().toLowerCase();
      assert.ok(line && !used.has(line), slug + ' missing or repeated advice: ' + line);
      used.add(line);
    }
    assert.ok(guide.mobile.length && guide.desktop.length && guide.tips.length, slug);
    assert.doesNotMatch(JSON.stringify(guide), /\b(?:coming soon|lorem ipsum|TBD)\b/i, slug);
  }
});

test('distinguish bonus progress from mission completion', () => {
  const runner = GAME_EDITORIALS['neon-hover-runner'];
  assert.match(runner.systems[0].body, /12 orbs are a separate bonus/);
  assert.match(runner.controller, /34%/);
  assert.match(GAME_EDITORIALS['neon-orb-defender'].overview[0], /Power Core Defence/);
  assert.match(GAME_EDITORIALS['climate-rescue-quest'].overview[0], /17 items/);
  assert.match(GAME_EDITORIALS['stack-tower'].tips[0], /trim resets/);
});

test('default controller mappings are game-specific and Word Dash stays keyboard-first', () => {
  const hints = Object.values(GAME_EDITORIALS).map(g => g.controller).filter(Boolean);
  assert.equal(new Set(hints).size, hints.length);
  assert.equal(GAME_EDITORIALS['word-dash'].controller, undefined);
  assert.match(GAME_EDITORIALS['brick-blaster'].controller, /X to launch left/);
  assert.match(GAME_EDITORIALS['swipe-racer'].controller, /A or X to boost/);
  assert.match(GAME_EDITORIALS['high-spead-racer'].controller, /LT or B/);
});
