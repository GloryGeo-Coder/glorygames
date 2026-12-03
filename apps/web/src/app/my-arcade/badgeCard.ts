import { gameThumbnailSources } from "@/lib/gameThumbnails";

export type Badge = { slug: string; name: string; game: string; icon: string; goal: string; cup?: Badge[]; tournament?: number };

// Only public game artwork and fixed catalogue copy go into the export.
export async function badgeCard(badge: Badge) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Image export unavailable");
  const bg = ctx.createLinearGradient(0, 0, 1080, 1080);
  bg.addColorStop(0, "#0ba17e");
  bg.addColorStop(.58, "#043c36");
  bg.addColorStop(1, "#031c26");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1080);
  const covers = badge.cup || [badge];
  const width = 1080 / covers.length;
  await Promise.all(covers.map(async ({ slug }, index) => {
    const image = new Image();
    image.src = gameThumbnailSources(slug)[0];
    try { await image.decode(); } catch { return; }
    ctx.save();
    ctx.translate(index * width, 0);
    ctx.beginPath();
    ctx.rect(0, 0, width, 480);
    ctx.clip();
    ctx.globalAlpha = .32;
    ctx.filter = "blur(24px)";
    ctx.drawImage(image, -40, -40, width + 80, 560);
    ctx.filter = "none";
    ctx.globalAlpha = 1;
    const scale = Math.min(width / image.width, 480 / image.height);
    const w = image.width * scale, h = image.height * scale;
    ctx.drawImage(image, (width-w)/2, (480-h)/2, w, h);
    ctx.restore();
  }));
  ctx.strokeStyle = "#ffd76c";
  ctx.lineWidth = 6;
  ctx.strokeRect(0, -5, 1080, 485);
  ctx.fillStyle = "#063831";
  ctx.beginPath();
  ctx.arc(540, 579, 79, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = "center";
  function line(text: string, size: number, y: number, color = "#fff9e8") {
    ctx!.font = "bold " + size + "px system-ui, sans-serif";
    ctx!.fillStyle = color;
    ctx!.fillText(text, 540, y, 950);
  }
  line(badge.icon, 85, 609);
  line(badge.tournament ? "WEEKLY TOURNAMENT   /   EDITION "+badge.tournament : badge.cup ? "\u2605   WEEKLY ARCADE CUP   \u2605" : "\u2605   ARCADE PASSPORT   \u2605", 36, 721, "#ffe083");
  line(badge.name, 82, 805);
  line(badge.tournament ? badge.game+"   /   "+badge.goal : badge.cup ? badge.game : "Unlocked in " + badge.game, 44, 882, "#c5ffed");
  line("webgamearena.com", 38, 1010, "#ffe083");
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Export failed")), "image/png"));
}
