import test from "node:test";
import { existsSync } from "node:fs";
import path from "node:path";
import { gameLaunchPath } from "../src/lib/gameLaunchPath";
import { gamePagePath } from "../src/lib/gamePaths";
import sitemap from "../src/app/sitemap";
import assert from "node:assert/strict";
import { GAME_CATALOG, catalogGame } from "../src/lib/gameCatalog";
import { fallbackGames } from "../src/lib/fallbackGames";
import { GAME_EDITORIALS } from "../src/content/gameEditorials";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GameEditorial from "../src/components/GameEditorial";
import DiscoveryLinks from "../src/components/DiscoveryLinks";
import LearningArcade from "../src/app/learning-arcade/page";
import CategoryHubPage from "../src/app/categories/[category]/page";
import SiteFooter from "../src/components/SiteFooter";
import Updates from "../src/app/game-updates/page";

test("category cards and walkthroughs link to playable guides without JavaScript", async () => {
  const paths = new Set(sitemap().map(entry => new URL(entry.url).pathname));
  for (const [category, slugs] of Object.entries({
    arcade: ["bubble-pop-arena"],
    educational: ["planet-builders", "safari-tycoon"],
  })) {
    const html = renderToStaticMarkup(await CategoryHubPage({params: Promise.resolve({category})}));
    for (const slug of slugs) {
      const href = gamePagePath(slug);
      assert.ok(paths.has(href), href);
      assert.ok(html.includes(`href="${href}"`), href);
      assert.ok(html.includes(`href="${href}#walkthrough"`), href);
      const guide = renderToStaticMarkup(React.createElement(GameEditorial, {slug, title: slug}));
      assert.ok(guide.includes('id="walkthrough"'), slug);
    }
  }
  const footer = renderToStaticMarkup(React.createElement(SiteFooter));
  for (const route of ["/categories/racing", "/leaderboard", "/tournaments"]) {
    assert.ok(paths.has(route) && footer.includes(`href="${route}"`), route);
  }
  const updates = renderToStaticMarkup(React.createElement(Updates));
  assert.ok(updates.includes('href="/play/bubble-pop-arena#walkthrough"'));
});

test("collection and simulation links reach canonical sitemap pages before hydration", () => {
  const paths = new Set(sitemap().map(entry => new URL(entry.url).pathname));
  const catalogue = renderToStaticMarkup(React.createElement(DiscoveryLinks));
  const lessons = renderToStaticMarkup(React.createElement(LearningArcade));
  for (const route of ["/categories/racing", "/categories/arcade", "/categories/educational", "/categories/adventure", "/tournaments"]) {
    assert.ok(catalogue.includes(`href="${route}"`), route);
  }
  for (const slug of ["planet-builders", "safari-tycoon", "physics-force-lab"]) {
    assert.ok(lessons.includes(`href="${gamePagePath(slug)}`), slug);
  }
  for (const [, href] of (catalogue + lessons).matchAll(/href="(\/[^"]+)"/g)) {
    assert.ok(paths.has(href.split("#")[0]), href);
  }
});

test("all 27 public catalog summaries and information-page summaries agree", () => {
  assert.equal(Object.keys(GAME_CATALOG).length, 27);
  assert.equal(GAME_CATALOG["safari-tycoon"].title, "Safari Tycoon");
  assert.deepEqual(Object.keys(GAME_EDITORIALS).sort(), Object.keys(GAME_CATALOG).sort());
  for (const [slug, entry] of Object.entries(GAME_CATALOG)) {
    const guide = GAME_EDITORIALS[slug];
    assert.equal(guide.summary, entry.description, slug);
    assert.equal(fallbackGames.find(g => g.slug === slug)?.description, entry.description);
    const rendered = renderToStaticMarkup(React.createElement(GameEditorial, { slug, title: fallbackGames.find(g => g.slug === slug)!.title }));
    const escapedOverview = guide.overview[0].replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    assert.ok(rendered.includes(escapedOverview), slug);
    assert.match(rendered, /Frequently asked questions/);
    const href = gameLaunchPath(slug);
    assert.notEqual(href, gamePagePath(slug), `Guide play link loops back: ${slug}`);
    assert.ok(rendered.includes(`href="${href}" target="_blank" rel="noopener noreferrer"`), slug);
    assert.ok(rendered.includes("opens in a new tab"), slug);
    if (href.startsWith("/games/")) assert.ok(existsSync(path.resolve("public", href.slice(1))), `Missing game entry: ${slug}`);
    for (const field of [guide.overview, guide.story, guide.howToPlay, guide.desktop, guide.mobile, guide.progression, guide.tips, guide.faqs]) assert.ok(field.length > 0, slug);
    assert.doesNotMatch(JSON.stringify(guide), /coming soon|prototype|development placeholder|no long scripted campaign|six-level campaign|ten-level sequence|game contains ten levels|game has ten stages/i, slug);
  }
});

test("every game renders its own first objective, tip and return instructions in the guide introduction", () => {
  const seen = new Set<string>();
  for (const [slug, guide] of Object.entries(GAME_EDITORIALS)) {
    const { objective, tip, save } = guide.opening;
    for (const sentence of [objective, tip, save]) {
      assert.ok(sentence.trim() && !seen.has(sentence), slug);
      seen.add(sentence);
    }
    const html = renderToStaticMarkup(<GameEditorial slug={slug} title={slug} />);
    const paragraph = renderToStaticMarkup(<p>{objective} {tip} {save}</p>);
    assert.ok(html.slice(0, html.indexOf("<article")).includes(paragraph), slug);
  }
});

test("published progression facts match the implemented finite paths and continuous modes", () => {
  const facts: Record<string, RegExp[]> = {
    "brick-blaster": [/five|5/i, /Neon Grid/, /Classic Arcade/],
    "bubble-pop-arena": [/six|6/i, /45 seconds/, /continuous/],
    "city-quest-rise-of-the-guardian": [/25/, /Amapiano/],
    "climate-rescue-quest": [/25/, /five|5/i],
    "cyber-shield-academy": [/16|Sixteen/i, /untimed/],
    "fruit-slice": [/25|Twenty-five/i, /Endless Arcade/],
    "high-spead-racer": [/six|6/i, /twelve|12/i, /recover/i],
    "kasi-quest": [/20/, /daily challenge/],
    "lost-jungle-3d-temple-of-the-sun": [/25/, /2\.5D/, /five story chapters/],
    "map-master-africa": [/84/, /504/, /56/, /Grades 4–10/],
    "math-sprint-arena": [/140/, /1 400/, /52/, /Grade 10/, /selected CAPS/],
    "neon-hover-runner": [/five|5/i, /Apex Night Run/],
    "neon-orb-defender": [/25/, /15/, /one per mission/],
    "planet-builders": [/20/, /Helios Valley/, /Frostline Basin/, /Ember Isles/, /summit beacon/i],
    "physics-force-lab": [/twelve|12/i],
    "recycle-rush": [/25/, /20/, /450/],
    "science-lab-dash": [/20/, /Glitch Experiment/],
    "sky-temple-3d-rise-of-the-relic-master": [/four|4/i, /Solar Sanctuary/, /five relics/],
    "space-dodger": [/18|eighteen/i, /GLB/, /escort/],
    "space-pilot-platformer": [/eight|8/i, /Final Gate/],
    "stack-tower": [/endless/, /Focus Mode/],
    "swipe-racer": [/Harbour Duel/, /Frostline Pass/, /six strips/i, /Mara/],
    "word-dash": [/four|4/i],
  };
  for (const [slug, patterns] of Object.entries(facts)) {
    const copy = JSON.stringify(GAME_EDITORIALS[slug]);
    for (const pattern of patterns) assert.match(copy, pattern, slug);
  }
});

test("final game names override legacy database names without changing routes or unknown games", () => {
  for (const [slug, title] of Object.entries({
    "high-spead-racer": "High Speed Racer: City of Legends",
    "map-master-africa": "Map Master Africa: World Explorer",
    "recycle-rush": "Recycle Rush: Restore Verdale",
  })) {
    const normalized = catalogGame({ id: "existing-id", slug, title: "Legacy name", category: "ARCADE", description: "Old description" });
    assert.equal(normalized.title, title); assert.equal(normalized.slug, slug); assert.equal(normalized.id, "existing-id");
    assert.equal(fallbackGames.find(g => g.slug === slug)?.title, title);
  }
  const unknown = { slug: "another-game", title: "Another Game", category: "ACTION", description: "Original description" };
  assert.deepEqual(catalogGame(unknown), unknown);
});

test("Recycle Rush keeps its story and arcade scope without a sponsorship claim", () => {
  const guide = GAME_EDITORIALS["recycle-rush"], copy = JSON.stringify(guide);
  assert.equal(guide.sponsor, undefined); assert.doesNotMatch(copy, /sponsored by Fibre Circle/i); assert.match(copy, /Verdale/); assert.match(copy, /25/); assert.match(copy, /20/);
  assert.doesNotMatch(copy, /PETCO|Polyco|Polyco SA|MetPac|eWASA/i);
});


test("sitemap includes canonical game guides and the restored leaderboard without private or standalone game URLs", () => {
  const urls = sitemap().map(entry => entry.url);
  assert.equal(urls.length, new Set(urls).size);
  assert.ok(urls.some(url => new URL(url).pathname === "/leaderboard"));
  for (const slug of Object.keys(GAME_CATALOG)) assert.ok(urls.some(url => new URL(url).pathname === gamePagePath(slug)), slug);
  for (const url of urls) assert.doesNotMatch(new URL(url).pathname, /\/api\/|\/login|\/signup|\/index\.html/);
});


test("every catalogue thumbnail loads an existing file first without repeated format probes", async () => {
  const { gameThumbnailSources } = await import("../src/lib/gameThumbnails");
  const { GameThumb } = await import("../src/components/GameThumb");
  for (const slug of Object.keys(GAME_CATALOG)) {
    const sources = gameThumbnailSources(slug);
    assert.equal(sources.length, new Set(sources).size);
    assert.ok(existsSync(path.resolve("public", sources[0].slice(1))), slug);
    const html = renderToStaticMarkup(React.createElement(GameThumb, {slug, title: "Game preview"}));
    assert.ok(html.includes(`src="${sources[0]}"`), slug);
  }
});
