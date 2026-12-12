// Exercise a local production build only. No accounts, production data or provider calls.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const base = "http://127.0.0.1:3086";
let server, browser;
async function run(width,height) {
  const mobile = width < 600;
  const context = await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
  const outside = [];
  await context.route("**/*",r=>{
    const url=new URL(r.request().url());
    if(url.origin!==base){ outside.push(url.hostname);return r.abort(); }
    if(url.pathname.startsWith("/api/"))return r.fulfill({json:{user:null,messages:[],scores:[]}});
    return r.continue();
  });
  let p=await context.newPage();
  const go=async path=>assert.equal((await p.goto(base+path)).status(),200,path);
  const click=async el=>mobile?el.tap():el.click();
  const dismiss=async()=>{const b=p.getByRole("button",{name:"Continue without analytics"});if(await b.isVisible())await b.click()};
  const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
    document.querySelector(".wgaHeaderInner").scrollWidth<=document.querySelector(".wgaHeaderInner").clientWidth+1),"horizontal overflow "+p.url()+" at "+width);
  p.setDefaultTimeout(20000);
  await go("/games");
  const hearts=p.locator("main .arcadeTile .arcadeHeart");
  await p.locator("main .arcadeHeart:enabled").first().waitFor();
  await dismiss();
  assert.equal(await hearts.count(),Object.keys(require('../src/lib/gameCatalog.ts').GAME_CATALOG).length);
  await fit();
  for(const img of await p.locator("main .arcadeTile img").all()){
    await img.scrollIntoViewIfNeeded();
    await img.evaluate(el=>el.decode());
    assert.ok(await img.evaluate(el=>el.naturalWidth>0));
  }
  await p.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
  const heart=p.getByRole("button",{name:"Favourite Brick Blaster",exact:true});
  if(mobile)await click(heart);else await heart.press("Space");
  assert.equal(await heart.getAttribute("aria-pressed"),"true");
  assert.equal(new URL(p.url()).pathname,"/games");
  await p.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
  await p.locator(".wgaHeader:not(.isHidden)").waitFor();
  if(mobile)await click(p.getByRole("button",{name:"Open menu"}));
  const nav=p.getByRole("navigation",{name:mobile?"Mobile navigation":"Main navigation"}).getByRole("link",{name:"My Arcade"});
  if(mobile)await nav.tap();else await nav.press("Enter");
  await click(p.locator(".dashTabs a[href='#library']"));
  await p.locator("#favourites li").waitFor();
  await fit();
  assert.equal(await p.locator("#recent li,#saves li").count(),0);
  assert.equal(await p.locator("#picks li").count(),4);
  assert.equal(await p.locator('#picks a[href="/play/brick-blaster"]').count(),0);
  await click(p.locator("#favourites li a"));
  await p.waitForURL("**/play/brick-blaster");
  await p.locator("main .arcadeHeart:enabled").first().waitFor();
  const play=p.locator('main a[data-arcade-launch="brick-blaster"]').first();
  await play.waitFor();await dismiss();
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("wga.my-arcade.v1")).recent.length),0);
  const [game]=await Promise.all([p.waitForEvent("popup"),click(play)]);
  await game.waitForLoadState("domcontentloaded");
  assert.match(game.url(),/brick-blaster\/index.html/);
  // Known checkpoint fixtures stand in for a completed board and a mid-flight save.
  await game.evaluate(()=>{
    localStorage.setItem("gg_brick_blaster_campaign_v1",JSON.stringify({unlocked:2,stars:[2]}));
    localStorage.setItem("wga.word-dash.salvage.v1",JSON.stringify({sector:1,done:2,hull:2,score:20,base:10}));
  });
  await game.close();await p.close();
  p=await context.newPage();p.setDefaultTimeout(20000);
  await go("/my-arcade#library");await p.locator("#recent li").waitFor();
  await click(p.locator('.dashTabs a[href="#profile"]'));
  await click(p.locator('.maNav a[href="#passport"]'));
  await p.locator('#passport [data-earned="true"]').waitFor();
  await click(p.locator('.dashTabs a[href="#library"]'));
  await p.locator("#recent li").waitFor();
  assert.equal(await p.locator("#favourites li").count(),1);
  assert.equal(await p.locator("#saves li").count(),2);
  await fit();
  for(const img of await p.locator("#saves img, #favourites img, #recent img, #picks img").all()){
    await img.scrollIntoViewIfNeeded();
    await img.evaluate(el=>el.decode());
  }
  await p.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
  if(process.env.ARCADE_SHOTS)await p.screenshot({path:process.env.ARCADE_SHOTS+"/arcade-"+width+".png",fullPage:true});
  await click(p.locator('#saves a[href*="word-dash"]'));
  await p.getByText("Continue flight",{exact:true}).waitFor();
  await go("/my-arcade#library");
  await click(p.locator("#favourites button"));
  await click(p.getByRole("button",{name:"Clear recent games"}));
  await click(p.getByLabel("Remember launches"));
  await click(p.locator('#saves a[href*="brick-blaster"]'));
  await p.waitForURL(/resume=1/);
  await go("/my-arcade#library");await p.locator("#saves li").first().waitFor();
  assert.equal(await p.locator("#recent li,#favourites li").count(),0);
  assert.equal(await p.locator("#saves li").count(),2);
  assert.equal(await p.getByLabel("Remember launches").isChecked(),false);
  assert.ok(!outside.some(h=>/doubleclick|googlesyndication|google-analytics/.test(h)));
  await p.evaluate(()=>localStorage.removeItem("wga.word-dash.salvage.v1"));
  await go("/games/word-dash/index.html");
  await p.emulateMedia({reducedMotion:mobile?"reduce":"no-preference"});
  await click(p.getByRole("button",{name:"Launch flight",exact:true}));
  const key="wga_arcade_passport_v1:word-dash";
  const shoot=async letter=>mobile?click(p.locator(".key").filter({hasText:new RegExp("^"+letter+"$")})):p.keyboard.press(letter.toLowerCase());
  await shoot(await p.locator(".contact.single").first().textContent());
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null);
  const word=await p.locator(".contact:not(.single)").first().textContent();
  for(const letter of word) await shoot(letter);
  const medal=p.locator(".arcadeStampNotice");
  await medal.waitFor();
  assert.match(await medal.innerText(),/Signal Scribe/);
  assert.equal(await medal.evaluate(el=>getComputedStyle(el).animationName==="none"),mobile);
  await p.close();
  p=await context.newPage();
  await p.addInitScript(()=>{
    Object.defineProperties(navigator,{
      canShare:{value:data=>!!data.files?.length},
      share:{value:async data=>{window.sent={url:data.url,file:data.files?.[0]?.type,text:data.text};throw new DOMException("Cancelled","AbortError")}},
      clipboard:{value:{writeText:async text=>{window.copied=text}}}
    });
  });
  await go("/my-arcade");
  await p.locator(".dashStats summary").click();
  await p.locator(".dashStats li").filter({hasText:"Letter Salvage"}).waitFor();
  assert.equal(await p.locator(".dashStats dd").nth(1).textContent(),"2");
  await click(p.locator('.dashDuo a[href="#passport"]'));
  await p.getByRole("button",{name:"Share Signal Scribe"}).waitFor();
  assert.equal(await p.locator(".maStamps li").count(),24);
  assert.equal(await p.locator(".maStamps button").count(),2);
  await click(p.getByRole("button",{name:"Share Signal Scribe"}));
  await p.locator(".badgeDialog img").evaluate(el=>el.decode());
  assert.equal(await p.locator(".badgeDialog img").evaluate(el=>el.naturalWidth),1080);
  await click(p.getByRole("button",{name:"Copy caption"}));
  await click(p.getByRole("button",{name:"Share to apps"}));
  const shared=await p.evaluate(()=>({sent:window.sent,copy:window.copied}));
  assert.equal(shared.sent.file,"image/png");
  assert.equal(shared.sent.url,"https://webgamearena.com/play/word-dash");
  assert.equal(shared.copy,shared.sent.text+" "+shared.sent.url);
  assert.equal(await p.locator(".badgeDialog").isVisible(),true);
  await click(p.getByRole("button",{name:"Close",exact:true}));
  await fit();
  await context.close();
  const fresh=await browser.newContext({viewport:{width,height}});
  await fresh.route("**/*",r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  p=await fresh.newPage();
  await go("/my-arcade#library");await p.locator("#picks li").first().waitFor();
  assert.equal(await p.locator("#favourites li,#recent li,#saves li").count(),0);
  await p.addInitScript(()=>Object.defineProperty(window,"localStorage",{get(){throw Error("Storage unavailable")}}));
  await p.goto("about:blank");
  await go("/my-arcade#library");
  await p.getByText(/Browser storage is blocked/).waitFor();
  assert.equal(await p.locator("#picks li").count(),4);
  await fresh.close();console.log("PASS guest library",width,height);
}
(async()=>{
  server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3086"],{env:{...process.env,DATABASE_URL:""},stdio:["ignore","pipe","pipe"]});
  server.stderr.resume();
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error("Local server timeout")),25000);
    server.on("exit",()=>reject(Error("Server stopped")));
    server.stdout.on("data",d=>{if(String(d).includes("Ready")){clearTimeout(timer);resolve()}});
  });
  browser=await chromium.launch({...(process.env.ARCADE_BROWSER?{executablePath:process.env.ARCADE_BROWSER}:{channel:"chrome",chromiumSandbox:true}),args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  for (const width of [1440,390,320]) await require("./guest-transfer-browser.cjs")(browser,base,width);
  for (const width of [320,1440]) await require("./family-safety-browser.cjs")(browser,base,width);
  await require("./my-arcade-dashboard.cjs")(browser,base);
  await require("./my-arcade-checkpoints.cjs")(browser,base);
  await require("./my-arcade-learning.cjs")(browser,base);
  await require("./my-arcade-fieldwork.cjs")(browser,base);
  await require("./my-arcade-workshop.cjs")(browser,base);
  await require("./my-arcade-flight.cjs")(browser,base);
  await require("./my-arcade-racer.cjs")(browser,base);
  for(const width of [1440,390,320]) await require("./my-arcade-xp-browser.cjs")(browser,base,width);
  for(const size of [[1440,900],[1132,800],[390,844],[320,568]])await run(...size);
  for (const mobile of [false,true]) await require("./my-arcade-discovery.cjs")(browser, base, mobile);
  for (const mobile of [false,true]) await require("./my-arcade-adventures.cjs")(browser, base, mobile);
  for (const mobile of [false,true]) await require("./my-arcade-cup.cjs")(browser, base, mobile);
  for (const mobile of [false,true]) await require("./my-arcade-rewards.cjs")(browser, base, mobile);
  for (const mobile of [false,true]) await require("./my-arcade-profile.cjs")(browser, base, mobile);
  for (const mobile of [false,true]) await require("./my-arcade-season.cjs")(browser, base, mobile);
  await require("./my-arcade-rooms.cjs")(browser,base);
  await require("./my-arcade-world.cjs")(browser,base);
  await require("./my-arcade-clubs.cjs")(browser,base);
  for (const mobile of [false,true]) await require("./my-arcade-tournaments.cjs")(browser, base, mobile);
  for (const mobile of [false,true]) await require("./my-arcade-friends.cjs")(browser, base, mobile);
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();server?.kill()});
