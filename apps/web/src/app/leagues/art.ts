import founder from "../../../public/games/_shared/founder.js";
import { palettes } from "@/lib/leagues.mjs";
type Pen = CanvasRenderingContext2D;
type Colour = keyof typeof palettes;
export function paint(
  c: Pen,
  colour: Colour,
  pattern: string,
  w: number,
  h: number,
) {
  const [dark, mid, light] = palettes[colour];
  c.save();
  c.scale(w / 1200, h / 540);
  const gradient = c.createLinearGradient(0, 0, 1200, 540);
  gradient.addColorStop(0, mid);
  gradient.addColorStop(0.42, dark);
  gradient.addColorStop(0.65, dark);
  gradient.addColorStop(1, mid);
  c.fillStyle = gradient;
  c.fillRect(0, 0, 1200, 540);
  c.fillStyle = light;
  if (pattern === "Rays") {
    c.translate(600, 280);
    for (let i = 0; i < 32; i++) {
      c.rotate(Math.PI / 16);
      c.globalAlpha = i % 2 ? 0.26 : 0.1;
      c.fill(new Path2D("M0 0L900 -50L900 50Z"));
    }
  } else if (pattern === "Diamond") {
    c.globalAlpha = 0.24;
    for (let x = 0; x <= 1200; x += 96)
      for (let y = 0; y < 650; y += 96) {
        c.fill(new Path2D("M" + x + " " + y + "l42 42 -42 42 -42 -42Z"));
      }
  } else
    for (let side = 0; side < 2; side++) {
      c.save();
      if (side) {
        c.translate(1200, pattern === "Sash" ? 540 : 0);
        c.scale(-1, pattern === "Sash" ? -1 : 1);
      }
      const motif = new Path2D(
        pattern === "Sash"
          ? "M-400 540L60 0H260L-200 540Z"
          : "M-150 0H0L230 270L0 540H-150L80 270Z",
      );
      for (const offset of [0, 165, 330]) {
        c.save();
        c.translate(offset, 0);
        c.globalAlpha = offset === 0 ? 0.68 : offset === 165 ? 0.3 : 0.09;
        c.fill(motif);
        c.globalAlpha = 0.65;
        c.strokeStyle = light;
        c.lineWidth = 3;
        c.stroke(motif);
        c.restore();
      }
      c.restore();
    }
  c.restore();
}
export type Award = {
  team: string;
  crest: string;
  palette: Colour;
  pattern: string;
  league: string;
  season: number;
  date: string;
  shared: boolean;
  points: number;
  record: string;
};
export function certificate(a: Award) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 900;
  const c = canvas.getContext("2d");
  if (!c) throw Error("Canvas unavailable");
  paint(c, a.palette, a.pattern, 1200, 900);
  const gold = c.createLinearGradient(0, 180, 0, 390);
  gold.addColorStop(0, "#fff9be");
  gold.addColorStop(0.55, "#ffcc54");
  gold.addColorStop(1, "#c87b15");
  c.fillStyle = "#021622e8";
  c.fillRect(58, 48, 1084, 804);
  c.strokeStyle = "#ffda79";
  c.lineWidth = 4;
  c.strokeRect(58, 48, 1084, 804);
  c.lineWidth = 1;
  c.strokeRect(72, 62, 1056, 776);
  const text = (
    s: string,
    y: number,
    size: number,
    color = "#fff7dd",
    font = "Arial",
    weight = 700,
  ) => {
    c.fillStyle = color;
    c.font = weight + " " + size + "px " + font;
    c.textAlign = "center";
    c.fillText(s, 600, y, 965);
  };
  text("W E B G A M E A R E N A", 130, 25, "#7ceccb");
  text(a.league + "   /   Season " + a.season, 183, 36);
  c.save();
  c.translate(600, 300);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.strokeStyle = "#ffce67";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(52, 74);
    c.quadraticCurveTo(138, 40, 136, -53);
    c.stroke();
    for (let i = 0; i < 7; i++) {
      let angle = i * 0.202;
      let x = 137 * Math.cos(angle),
        y = -41 + 121 * Math.sin(angle);
      for (const sign of [-1, 1]) {
        c.fillStyle = i % 2 ? "#ffdf80" : "#df9e37";
        c.beginPath();
        c.ellipse(
          x + sign * 14,
          y - 10,
          6,
          19,
          sign * 0.85 + angle * 0.45,
          0,
          2 * Math.PI,
        );
        c.fill();
      }
    }
    c.restore();
  }
  c.restore();
  c.fillStyle = gold;
  c.beginPath();
  c.arc(600, 300, 82, 0, 2 * Math.PI);
  c.fill();
  c.fillStyle = palettes[a.palette][0];
  c.beginPath();
  c.arc(600, 300, 73, 0, 2 * Math.PI);
  c.fill();
  text(
    a.crest,
    333,
    90,
    "white",
    '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif',
    400,
  );
  text(
    a.shared
      ? "S H A R E D   C H A M P I O N S"
      : "S E A S O N   C H A M P I O N S",
    447,
    29,
    "#ffda79",
  );
  text(a.team, 523, 78, "#fff9da", "Georgia");
  text(a.points + " league points", 579, 38, "#ffda79");
  text(a.record, 625, 29, "#fff7dd", "Arial", 400);
  text("Season closed " + a.date + " UTC", 665, 23, "#b3d6d1", "Arial", 400);
  founder.draw(c, 600, 751);
  text("Friendly league    /    webgamearena.com", 812, 22, "#7ceccb");
  return canvas.toDataURL("image/png");
}
