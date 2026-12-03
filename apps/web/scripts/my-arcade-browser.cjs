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
  p.setDefaultTimeout(9000);
  await go("/games");
  const hearts=p.locator(".arcadeTile .arcadeHeart");
  await hearts.first().waitFor();
  await dismiss();
  assert.equal(await hearts.count(),24);
  await fit();
  const heart=p.getByRole("button",{name:"Favourite Brick Blaster",exact:true});
  if(mobile)await click(heart);else await heart.press("Space");
  assert.equal(await heart.getAttribute("aria-pressed"),"true");
  assert.equal(new URL(p.url()).pathname,"/games");
  if(mobile)await click(p.getByRole("button",{name:"Open menu"}));
  await click(p.getByRole("navigation",{name:mobile?"Mobile navigation":"Main navigation"}).getByRole("link",{name:"My Arcade"}));
  await p.locator("#favourites li").waitFor();
  await fit();
  assert.equal(await p.locator("#recent li,#saves li").count(),0);
  assert.equal(await p.locator("#picks li").count(),4);
  assert.equal(await p.locator('#picks a[href="/play/brick-blaster"]').count(),0);
  await click(p.locator("#favourites li a"));
  const play=p.locator('a[data-arcade-launch="brick-blaster"]').first();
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
  p=await context.newPage();p.setDefaultTimeout(9000);
  await go("/my-arcade");await p.locator("#recent li").waitFor();
  await p.locator('#passport [data-earned="true"]').waitFor();
  assert.equal(await p.locator("#favourites li").count(),1);
  assert.equal(await p.locator("#saves li").count(),2);
  await fit();
  if(process.env.ARCADE_SHOTS)await p.screenshot({path:process.env.ARCADE_SHOTS+"/arcade-"+width+".png",fullPage:true});
  await click(p.locator('#saves a[href*="word-dash"]'));
  await p.getByText("Continue flight",{exact:true}).waitFor();
  await go("/my-arcade");
  await click(p.locator("#favourites button"));
  await click(p.getByRole("button",{name:"Clear recent games"}));
  await click(p.getByLabel("Remember launches"));
  await click(p.locator('#saves a[href*="brick-blaster"]'));
  await p.waitForURL(/resume=1/);
  await go("/my-arcade");await p.locator("#saves li").first().waitFor();
  assert.equal(await p.locator("#recent li,#favourites li").count(),0);
  assert.equal(await p.locator("#saves li").count(),2);
  assert.equal(await p.getByLabel("Remember launches").isChecked(),false);
  assert.ok(!outside.some(h=>/doubleclick|googlesyndication|google-analytics/.test(h)));
  await context.close();console.log("PASS guest library",width,height);
}
(async()=>{
  server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","3086"],{env:{...process.env,DATABASE_URL:""},stdio:["ignore","pipe","pipe"]});
  server.stderr.resume();
  await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error("Local server timeout")),25000);
    server.on("exit",()=>reject(Error("Server stopped")));
    server.stdout.on("data",d=>{if(String(d).includes("Ready")){clearTimeout(timer);resolve()}});
  });
  browser=await chromium.launch(process.env.ARCADE_BROWSER?{executablePath:process.env.ARCADE_BROWSER}:{channel:"chrome",chromiumSandbox:true});
  for(const size of [[1440,900],[1132,800],[390,844],[320,568]])await run(...size);
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();server?.kill()});
