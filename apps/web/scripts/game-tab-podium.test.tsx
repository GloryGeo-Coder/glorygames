import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Podium } from "../src/app/rooms/Party";

function render(scores: number[], ranks: number[]) {
  return renderToStaticMarkup(
    createElement(Podium, {
      rows: scores.map((points, id) => ({ id, points, rank: ranks[id] })),
    }),
  );
}
test("individual podium shows the three medal places and excludes fourth", () => {
  const html = render([40, 32, 17, 8], [1, 2, 3, 4]);
  for (const rank of [1, 2, 3])
    assert.ok(html.includes('data-place="' + rank + '"'));
  assert.match(html, /Gold Comet wins!/);
  assert.match(html, /Sky Otter/);
  assert.doesNotMatch(html, /Coral Panda/);
});
test("tied champions share gold and unscored games have no medal", () => {
  const html = render([18, 18, 9], [1, 1, 3]);
  assert.match(html, /Joint champions/);
  assert.match(html, /Mint Fox/);
  assert.doesNotMatch(html, /data-place="2"/);
  assert.match(html, /data-place="3"/);
  const empty = render([0, 0], [0, 0]);
  assert.match(empty, /No qualifying scores/);
  assert.doesNotMatch(empty, /data-place=/);
});
