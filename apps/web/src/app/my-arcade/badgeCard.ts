import { gameThumbnailSources } from "@/lib/gameThumbnails";

export type Badge = { slug: string; name: string; game: string; icon: string; goal: string };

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
  const image = new Image();
  image.src = gameThumbnailSources(badge.slug)[0];
  try {
    await image.decode();
    // Keep the full cover visible, including titles along the bottom edge.
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 1080, 480);
    ctx.clip();
    ctx.globalAlpha = .32;
    ctx.filter = "blur(24px)";
    ctx.drawImage(image, -40, -40, 1160, 560);
    ctx.filter = "none";
    ctx.globalAlpha = 1;
    const scale = Math.min(1080 / image.width, 480 / image.height);
    const w = image.width * scale, h = image.height * scale;
    ctx.drawImage(image, (1080-w)/2, (480-h)/2, w, h);
    ctx.restore();
  } catch { /* The medal and title still work offline. */ }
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
  line("\u2605   ARCADE PASSPORT   \u2605", 36, 721, "#ffe083");
  line(badge.name, 82, 805);
  line("Unlocked in " + badge.game, 44, 882, "#c5ffed");
  line("webgamearena.com", 38, 1010, "#ffe083");
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Export failed")), "image/png"));
}
