import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAME_CATALOG } from '../../apps/web/src/lib/gameCatalog.ts';
import { selectRelated } from '../../apps/web/src/lib/relatedGames.ts';
const games = Object.entries(GAME_CATALOG).map(([slug, entry]) => ({slug,...entry}));
test('every catalogue card has a packaged WebM sample', () => {
  for (const { slug } of games) {
    const name = slug === 'sky-temple-3d-rise-of-the-relic-master' ? 'sky-temple' : slug;
    const sample = readFileSync(new URL(`../../apps/web/public/previews/${name}.webm`, import.meta.url));
    assert.equal(sample.readUInt32BE(0), 0x1a45dfa3, slug);
  }
});
test('every public game has four distinct neighbors and at least one incoming guide link', () => {
  const incoming = new Set();
  for (const game of games) {
    const picks = selectRelated(game.slug,game.category,games).map(item=>item.slug);
    assert.equal(new Set(picks).size,4,game.slug);
    assert.ok(!picks.includes(game.slug),game.slug);
    for(const slug of picks) incoming.add(slug);
  }
  assert.deepEqual(incoming,new Set(games.map(g=>g.slug)));
});
test('related picks respect available rows, category fallback and a smaller limit', () => {
  const options = [{slug:'other',category:'PUZZLE'},{slug:'future',category:'ARCADE'},{slug:'fruit-slice',category:'ARCADE'}];
  assert.deepEqual(selectRelated('fruit-slice','ARCADE',options,1),[options[1]]);
  assert.deepEqual(selectRelated('other','PUZZLE',[],4),[]);
});

import { filters, browseUrl, matches, makePicker, profile, saves, duration, difficulty } from '../../apps/web/src/lib/gameDiscovery.ts';
const library = games.map(g=>({...g,title:g.title||g.slug,tags:[]}));

test('each game has an opening goal, difficulty, time band and progress type',()=>{
  for (const game of library) {
    const info=profile(game.slug);
    assert.ok(info,game.slug);
    assert.ok(info.goal.length>25 && difficulty[info.level] && duration[info.time] && saves[info.save]);
    assert.ok(matches(library,filters({difficulty:info.level,time:info.time,save:info.save})).includes(game));
  }
  assert.equal(profile('future'),undefined);
});
test('filters combine, preserve legacy links and ignore unsupported options',()=>{
  const f=filters({category:'WORD_TRIVIA',q:'letter salvage',difficulty:'easy',save:'resume',time:'quick'});
  assert.equal(browseUrl(f),'/games?q=letter+salvage&category=word-trivia&difficulty=easy&time=quick&save=resume');
  assert.deepEqual(matches(library,f).map(g=>g.slug),['word-dash']);
  assert.equal(matches(library,{...f,save:'fresh'}).length,0);
  assert.equal(browseUrl(filters({q:['one','two'],sort:'constructor',save:'wrong',time:'unknown'})),'/games');
  assert.equal(profile(matches(library,filters({sort:'time'}))[0].slug).minutes,3);
  assert.equal(profile(matches(library,filters({sort:'level'}))[0].slug).level,'easy');
});
test('surprises exhaust matches before repeating, even across sort changes or a cycle boundary',()=>{
  const draw=makePicker(()=>0.99);
  assert.equal(draw([]),'');
  assert.equal(draw(['a']),'a');
  const pool=library.map(g=>g.slug);
  const round=pool.map(()=>draw(pool.reverse()));
  assert.equal(new Set(round).size,pool.length);
  assert.notEqual(draw(pool),round.at(-1));
  assert.equal(draw(['b','b']),'b');
  assert.equal(draw([]),'');
});
