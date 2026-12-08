const assert = require("node:assert/strict");
module.exports = async function safety(
  browser,
  base,
  width,
  checkConsent = false,
) {
  const touch = width < 600,
    context = await browser.newContext({
      viewport: { width, height: touch ? 568 : 900 },
      isMobile: touch,
      hasTouch: touch,
      serviceWorkers: "block",
    });
  const requests = [],
    outbound = [],
    errors = [];
  try {
    await context.route("**/*", (r) => {
      const req = r.request(),
        u = new URL(req.url());
      if (u.origin !== base) {
        outbound.push(u.hostname);
        return r.abort();
      }
      if (u.pathname === "/api/chat/report") {
        requests.push(req.postDataJSON());
        if (requests.length === 1)
          return r.fulfill({ status: 429, json: { ok: false } });
        if (requests.length === 2) return r.abort();
        return r.fulfill({ json: { ok: true } });
      }
      if (u.pathname === "/api/chat" && req.method() === "POST")
        return r.fulfill({ status: 400, json: { ok: false } });
      if (u.pathname === "/api/chat")
        return r.fulfill({
          json: {
            ok: true,
            messages: [
              {
                id: "fixture-1",
                user: "Guest",
                text: "Synthetic message",
                ts: 1,
              },
            ],
          },
        });
      if (u.pathname.startsWith("/api/"))
        return r.fulfill({ json: { user: null, entries: [], scores: [] } });
      if (req.method() !== "GET") return r.abort();
      return r.continue();
    });
    const p = await context.newPage();
    p.setDefaultTimeout(14000);
    p.on("pageerror", (e) => errors.push(e.message));
    const button = (name) => p.getByRole("button", { name, exact: true });
    async function hit(l) {
      await l.scrollIntoViewIfNeeded();
      if (touch) await l.tap();
      else {
        await l.focus();
        await l.press("Enter");
      }
    }
    const fits = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        "horizontal overflow",
      );
    await p.addInitScript(() => {
      if (location.pathname === "/game-saves")
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new DOMException("Storage disabled", "SecurityError");
          },
        });
    });
    await p.goto(base + "/game-saves");
    await p.locator(".arcadeWarning").waitFor();
    if (checkConsent) {
      const no = button("Continue without analytics");
      await no.scrollIntoViewIfNeeded();
      assert(
        await no.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(
            document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
          );
        }),
        "refusal covered",
      );
      if (width === 320) {
        await no.focus();
        await p.keyboard.press("Enter");
        await no.waitFor({ state: "hidden" });
        await hit(button("Analytics settings"));
        await no.waitFor();
      }
      await hit(no);
      await no.waitFor({ state: "hidden" });
      assert(await p.locator(".arcadeWarning").isVisible());
    }
    await hit(button("Dismiss"));
    await p.locator(".arcadeWarning").waitFor({ state: "hidden" });
    await p.goto(base + "/play/brick-blaster");
    await p.getByText("Synthetic message", { exact: true }).waitFor();
    await p.evaluate(() => document.fonts.ready.then(() => true));
    await hit(button("Hide chat"));
    assert(
      !(await p.getByText("Synthetic message", { exact: true }).isVisible()),
    );
    await hit(button("Show chat"));
    await p.getByText("Synthetic message", { exact: true }).waitFor();
    await hit(button("Report"));
    await p.getByText(/Too many requests/).waitFor();
    assert(
      !(await p.getByText("Synthetic message", { exact: true }).isVisible()),
    );
    await hit(button("Retry report 1"));
    await p.getByText(/Delivery unconfirmed. Try again/).waitFor();
    await hit(button("Retry report 1"));
    await p.getByText(/Report received/).waitFor();
    assert.deepEqual(requests, Array(3).fill({ messageId: "fixture-1" }));
    await p.getByLabel("Public chat message").fill("Rejected test");
    await hit(p.locator(".ggChatInputRow button"));
    await p.getByText(/Delivery unconfirmed. Check chat/).waitFor();
    assert.equal(
      await p.getByText("Rejected test", { exact: true }).count(),
      0,
    );
    await hit(p.getByText("Follow up on report 1"));
    const draft = p.getByText("Open email draft");
    const link = async () =>
      decodeURIComponent(await draft.getAttribute("href"));
    await p
      .getByText("Game chat message fixture-1", { exact: false })
      .waitFor();
    assert.match(
      await link(),
      /^mailto:support@webgamearena\.com\?.*Game chat message fixture-1/s,
    );
    assert(!/Synthetic message|Rejected test/.test(await link()));
    await fits();
    const id = "12345678-1111-2222-3333-123456789012";
    await p.goto(base + "/report#comment/" + id + "/2/1/" + id);
    await p.getByText("Include this reference").waitFor();
    await p.waitForFunction(() =>
      document
        .querySelector('a[href^="mailto:support"]')
        ?.href.includes("Community%20comment"),
    );
    assert((await link()).includes("#c-" + id));
    await fits();
    await p.goto(base + "/report#private-invite-secret");
    await p.getByText("Include this reference").waitFor({ state: "hidden" });
    assert(!(await link()).includes("private-invite"));
    assert.deepEqual(errors, []);
    assert.deepEqual(
      outbound.filter((h) => /google|doubleclick/.test(h)),
      [],
    );
    console.log(
      "PASS",
      width,
      "blocked storage",
      checkConsent ? "and analytics refusal" : "",
      "chat hide, rate limit, network failure, retry, failed send, safe report drafts",
    );
  } finally {
    await context.close();
  }
};
