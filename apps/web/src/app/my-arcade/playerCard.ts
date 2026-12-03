import { frameArt, type Card } from "./profile";
async function art(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}
export function caption(card: Card) {
  return [
    card.name + " · " + card.title + " on WebGameArena",
    ...card.pins.map((p) => p.kind + " — " + p.name + " (" + p.detail + ")"),
    "Build your own player card at https://webgamearena.com/my-arcade#profile",
  ].join("\n");
}
export async function playerCard(card: Card) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  const [atlas, ring] = await Promise.all([
    art("/future-play/arcade-avatars.webp"),
    art(frameArt(card.style)),
  ]);
  const [, , light, deep] = card.style;
  const circle = (x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
  };
  const label = (
    s: string,
    x: number,
    y: number,
    size: number,
    width: number,
    colour = "#fff9df",
  ) => {
    ctx.textAlign = "center";
    ctx.font = "bold " + size + "px system-ui,sans-serif";
    ctx.fillStyle = colour;
    ctx.fillText(s, x, y, width);
  };
  const bg = ctx.createRadialGradient(540, 300, 5, 540, 340, 775);
  bg.addColorStop(0, deep);
  bg.addColorStop(0.49, "#08363e");
  bg.addColorStop(1, "#02151f");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1080);
  ctx.strokeStyle = light + "77";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(25, 25, 1030, 1030, 45);
  ctx.stroke();
  for (let i = 0; i < 108; i++) {
    const x = 65 + ((i * 541) % 950),
      y = 137 + ((i * i * 37 + i * 31) % 375);
    ctx.fillStyle = light + (i % 4 ? "88" : "ee");
    circle(x, y, 1 + (i % 4));
    ctx.fill();
  }
  for (let i = 0; i < 12; i++) {
    ctx.strokeStyle = light + (i === 0 ? "99" : "25");
    ctx.beginPath();
    ctx.moveTo(26, 305 + i * 9);
    ctx.bezierCurveTo(350, 575 + i * 7, 655, 85 + i * 18, 1054, 380 + i * 7);
    ctx.stroke();
  }
  label("W E B G A M E A R E N A", 540, 103, 33, 890, light);
  ctx.save();
  circle(540, 319, 135);
  ctx.clip();
  const tile = atlas.width / 3;
  ctx.drawImage(
    atlas,
    (card.avatar % 3) * tile,
    Math.floor(card.avatar / 3) * tile,
    tile,
    tile,
    402,
    181,
    276,
    276,
  );
  ctx.restore();
  ctx.drawImage(ring, 342, 121, 396, 396);
  label(card.name, 540, 594, 82, 935);
  label(card.title, 540, 660, 46, 935, light);
  const width = Math.min(440, 930 / Math.max(1, card.pins.length));
  if (!card.pins.length) {
    label(
      card.character + "   /   " + card.style[0] + " frame",
      540,
      816,
      39,
      900,
    );
  } else
    for (const [i, p] of card.pins.entries()) {
      const x = 540 + (i - (card.pins.length - 1) / 2) * width;
      ctx.beginPath();
      ctx.roundRect(x - width / 2 + 7, 716, width - 14, 216, 24);
      ctx.fillStyle = "#052929";
      ctx.fill();
      ctx.strokeStyle = light + "99";
      ctx.stroke();
      label(
        "✦  " + p.kind.toUpperCase() + "  ✦",
        x,
        780,
        25,
        width - 40,
        "#ffda72",
      );
      label(p.name, x, 841, 39, width - 42);
      // Long game names wrap at word boundaries before fitting each line.
      const words = p.detail.split(" ");
      let lines = [p.detail];
      if (p.detail.length > 20 && words.length > 1) {
        const mid = Math.ceil(words.length / 2);
        lines = [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
      }
      lines.forEach((line, j) =>
        label(line, x, 883 + j * 30, 25, width - 44, "#bce9db"),
      );
    }
  label("webgamearena.com", 540, 1011, 34, 900, light);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(Error("PNG unavailable"))),
      "image/png",
    ),
  );
}
