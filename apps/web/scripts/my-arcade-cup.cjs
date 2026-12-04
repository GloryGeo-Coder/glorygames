const assert = require("node:assert/strict");

// Run in a clean guest context. Never submit scores, send shares or contact a social app.
module.exports = async function cupRun(browser, base, mobile, live = false) {
  const context = await browser.newContext({
    viewport: mobile ? { width: 320, height: 640 } : { width: 1440, height: 900 },
    isMobile: mobile, hasTouch: mobile, serviceWorkers: "block"
  });
  try {
    const ads = [];
    await context.route("**/*", r => {
      const u = new URL(r.request().url());
      if (/doubleclick|googlesyndication|googleadservices/.test(u.hostname)) ads.push(u.hostname);
      if (u.origin !== base || r.request().method() !== "GET") return r.abort();
      if (u.pathname.startsWith("/api/")) return r.fulfill({json:{user:null,scores:[],messages:[]}});
      return r.continue();
    });
    if (!live) await context.addInitScript(() => {
      // Pin just the calendar. Game animations and timers still run in real time.
      const now = Date.now, offset = Date.UTC(2026,11,3,12) - now();
      Date.now = () => now() + offset;
    });
    const hit = l => mobile ? l.tap() : l.click();
    // Hold the runtime response to reproduce an early tap on a slow connection.
    for (const slug of ["word-dash","swipe-racer"]) {
      const slow = await context.newPage();
      let release;
      const gate = new Promise(resolve=>{release=resolve});
      await slow.route("**/games/"+slug+"/game.js?*",async route=>{await gate;await route.continue()});
      try {
        await slow.goto(base+"/games/"+slug+"/index.html",{waitUntil:"commit"});
        const start = slow.locator("#btnStart");
        await start.waitFor();
        assert(await start.isDisabled(),slug+" must wait for its input handlers");
        assert.match(await start.innerText(),/Loading/);
        release();
        await slow.locator("#btnStart:enabled").waitFor();
      } finally { release(); await slow.close(); }
    }
    const p = await context.newPage();
    const cup = p.locator("#weekly-cup");
    await p.goto(base + "/my-arcade#weekly-cup", {waitUntil:"domcontentloaded"});
    await cup.locator(".cupGames").waitFor();
    const decline = p.getByRole("button",{name:"Continue without analytics"});
    if (await decline.isVisible()) await hit(decline);
    assert.equal(await cup.locator(".cupGames li").count(),3);
    assert.equal(await cup.locator("[data-complete=true]").count(),0);
    assert.equal(await cup.locator(".cupShelf button").count(),0);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if (process.env.CUP_SHOTS) await cup.screenshot({path:process.env.CUP_SHOTS+"/weekly-start-"+mobile+".png"});
    let finished = 0;
    for (const slug of ["word-dash","cyber-shield-academy","swipe-racer"]) {
      const launch = cup.locator('a[data-arcade-launch="'+slug+'"]');
      const [game] = await Promise.all([p.waitForEvent("popup"), hit(launch)]);
      await game.bringToFront();
      if (slug === "word-dash") {
        await hit(game.getByRole("button",{name:"Launch flight",exact:true}));
        const word=await game.locator(".contact:not(.single)").first().textContent();
        for (const letter of word) {
          if (mobile) await hit(game.locator(".key").filter({hasText:new RegExp("^"+letter+"$")}));
          else await game.keyboard.press(letter.toLowerCase());
        }
      } else if (slug === "cyber-shield-academy") {
        await hit(game.locator("#overlayStartBtn"));
        await game.locator("#cmdInput").fill("cat briefing.txt");
        await game.locator("#cmdInput").press("Enter");
      } else {
        // Harbour Duel's first gate is on the starting lane.
        await hit(game.locator("#btnStart"));
      }
      const notice = game.locator(".arcadeStampNotice");
      await notice.waitFor();
      if (++finished === 3) assert.match(await notice.innerText(),/Weekly Arcade Cup won/);
      await game.close();
      await cup.locator("[data-complete=true]").nth(finished-1).waitFor();
      assert.equal(await cup.locator(".cupShelf button").count(),finished===3?1:0);
    }
    await p.reload({waitUntil:"domcontentloaded"});
    await cup.getByText(/Cup won!/).waitFor();
    await hit(p.locator(".dashTabs a[href='#profile']"));
    await hit(p.locator(".maNav a[href='#cabinet']"));
    await p.getByText("1 week in a row",{exact:true}).waitFor();
    for (const name of ["Ember","Atlas","Blaze"]) {
      assert(await p.getByRole("button",{name:"Choose "+name}).isEnabled());
    }
    await hit(p.locator(".dashTabs a[href='#compete']"));
    await hit(p.locator(".maNav a[href='#weekly-cup']"));
    if (process.env.CUP_SHOTS) await cup.screenshot({path:process.env.CUP_SHOTS+"/weekly-won-"+mobile+".png"});
    await hit(cup.getByRole("button",{name:/Share Signal Sprint/}));
    await p.locator(".badgeDialog img").evaluate(img=>img.decode());
    assert.match(await p.locator(".badgeDialog textarea").inputValue(),/my-arcade#weekly-cup$/);
    const [download] = await Promise.all([p.waitForEvent("download"), hit(p.getByText("Save PNG",{exact:true}))]);
    assert.equal(download.suggestedFilename(),"arcade-cup-20787-badge.png");
    if (process.env.CUP_SHOTS) await download.saveAs(process.env.CUP_SHOTS+"/weekly-trophy.png");
    await hit(p.locator(".badgeDialog button").filter({hasText:"Close"}));
    if (!live) {
      await p.evaluate(()=>{Date.now=()=>Date.UTC(2026,11,7,0);window.dispatchEvent(new Event("pageshow"))});
      await cup.getByText("0 of 3 goals complete").waitFor();
    await hit(p.locator(".dashTabs a[href='#profile']"));
    await hit(p.locator(".maNav a[href='#cabinet']"));
      await hit(p.locator("#cabinet").getByRole("button",{name:/Share trophy for Signal Sprint/}));
      await p.locator(".badgeDialog img").evaluate(img=>img.decode());
    } else {
      await p.goto(base+"/",{waitUntil:"domcontentloaded"});
      await p.locator(".weeklyCupLink").filter({hasText:"Cup won"}).waitFor();
    }
    assert.deepEqual(ads,[]);
    console.log("PASS three real goals, trophy, reload, PNG and "+(live?"homepage":"rollover"),mobile?"touch":"desktop");
  } finally { await context.close(); }
};
