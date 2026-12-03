const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
module.exports = async function checkCard(x, size, winner) {
  const p = x.p,
    phone = size === "phone";
  const img = p.locator(".victoryExport img");
  await img.waitFor();
  const code = (await p.locator(".roomCode strong").textContent()).replace(
    "-",
    "",
  );
  const snapshot = await img.evaluate(async (el) => {
    await el.decode();
    const data = new Uint8Array(await (await fetch(el.src)).arrayBuffer());
    return {
      w: el.naturalWidth,
      h: el.naturalHeight,
      alt: el.alt,
      bytes: Array.from(data),
    };
  });
  assert.deepEqual([snapshot.w, snapshot.h], [1080, 1080]);
  assert(
    snapshot.alt.includes(winner) &&
      !snapshot.alt.replaceAll("-", "").includes(code),
  );
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    x.hit(p.getByRole("link", { name: "Download PNG" })),
  ]);
  const png = await fs.readFile(await download.path());
  assert.deepEqual(png, Buffer.from(snapshot.bytes));
  if (process.env.ROOM_SHOTS)
    await download.saveAs(process.env.ROOM_SHOTS + "/victory-" + size + ".png");
  // Intercept the device share sheet and clipboard. No invitations or results leave the test.
  await p.evaluate((phone) => {
    Object.defineProperties(navigator, {
      canShare: {
        configurable: true,
        value: ({ files }) => phone && files[0].type === "image/png",
      },
      share: {
        configurable: true,
        value: async ({ text, files }) => {
          window.sharedCard = {
            text,
            bytes: Array.from(new Uint8Array(await files[0].arrayBuffer())),
          };
        },
      },
      clipboard: {
        configurable: true,
        value: {
          writeText: async (t) => {
            window.captionCopy = t;
          },
        },
      },
    });
  }, phone);
  await x.hit(x.button("Copy caption"));
  await x.hit(x.button("Share victory card"));
  const caption = await p.evaluate(() => window.captionCopy);
  assert(
    caption.includes(winner) &&
      caption.includes("webgamearena.com/rooms") &&
      !caption.includes("#join") &&
      !caption.replaceAll("-", "").includes(code),
  );
  if (phone) {
    await p.getByText("Share menu closed.").waitFor();
    const shared = await p.evaluate(() => window.sharedCard);
    assert.equal(shared.text, caption);
    assert.deepEqual(Buffer.from(shared.bytes), png);
  } else await p.getByText(/Download the PNG and attach/).waitFor();
  console.log(
    "PASS",
    size,
    "1080px PNG matches preview, caption omits invite, share",
    phone ? "file handoff (simulated)" : "fallback",
  );
};
