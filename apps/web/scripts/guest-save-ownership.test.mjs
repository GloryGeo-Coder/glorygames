import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createCampaignSave } from '../public/games/sky-temple-3d-rise-of-the-relic-master/preview3d/campaign-save.mjs';

function memory() {
  const data = new Map();
  return {
    getItem: k => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: k => data.delete(k),
  };
}

test('two tabs can read, but a stale pagehide cannot replace a newer run or undo its deletion', () => {
  const localStorage = memory(), window = {}, notices = [];
  const document = {
    getElementById: id => notices.find(n => n.id === id),
    createElement: () => ({style: {}, setAttribute() {}}),
    body: {appendChild: n => notices.push(n)},
  };
  runInNewContext(readFileSync(new URL('../public/games/_shared/checkpoint-guard.js', import.meta.url), 'utf8'),
    {window, document, localStorage});
  const tab = () => window.watchArcadeSave(['run', 'unlock']);
  const older = tab(), newer = tab();
  assert.ok(newer(() => localStorage.setItem('run', 1)));
  assert.ok(newer(() => localStorage.setItem('run', 2)));
  assert.equal(older(() => assert.fail('stale overwrite')), false);
  const replay = tab();
  newer(() => localStorage.removeItem('run'));
  assert.equal(replay(() => assert.fail('resurrected save')), false);
  assert.equal(older(() => assert.fail('stale even after deletion')), false);
  assert.equal(notices.length, 1);
  const next = tab();
  localStorage.setItem('unlock', 3);
  assert.equal(next(() => assert.fail('lost unlock')), false);
  assert.ok(tab()(() => localStorage.setItem('run', 3)));
});

test('Sky Temple preserves a newer checkpoint and world selection against old writes, resets and completion', () => {
  const storage = memory();
  const tab = () => createCampaignSave({storage, world:'crystal', relicIds:['relic-echo'],
    checkpointIds:['echo'], enemyIds:[], guardianMaxHp:1});
  const a = tab(), b = tab();
  const save = {checkpointId:'echo', relicIds:['relic-echo'], defeatedEnemyIds:[],
    guardianDefeated:false, guardianHp:1, health:2, score:725};
  assert.ok(b.write(save));
  assert.equal(a.write({...save, score:0}), false);
  assert.equal(a.clear(), false);
  a.complete('storm');
  assert.equal(tab().load().score, 725);
  assert.equal(tab().lastWorld(), 'crystal');
  const old = tab();
  b.complete('storm');
  assert.equal(old.write(save), false);
  assert.equal(tab().lastWorld(), 'storm');
  assert.equal(tab().load(), null);
});
