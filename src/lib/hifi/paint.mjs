// Lettering for the walk-in view: shop signs, the departures board and the milestones, painted on
// canvases from the site's own names and prices.
import { CanvasTexture, SRGBColorSpace } from "three";

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Text that never runs past `max`: it is set smaller first, then cut with an ellipsis. */
function fitted(context, text, x, y, max, size, font, least = 0.7) {
  let px = size;
  context.font = font(px);
  while (px > size * least && context.measureText(text).width > max) context.font = font((px -= 2));
  let shown = text;
  while (shown.length > 1 && context.measureText(shown === text ? shown : `${shown}…`).width > max) shown = shown.slice(0, -1);
  context.fillText(shown === text ? shown : `${shown.trimEnd()}…`, x, y);
}

/** A painted scene for a shop with no photograph: hills and a fort, or one of our travellers on the road. */
function drawing(c, x, y, w, h, coach) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.translate(x, y);
  const sky = c.createLinearGradient(0, 0, 0, h * 0.8);
  sky.addColorStop(0, "#3b5b9d");
  sky.addColorStop(0.55, "#f08a6a");
  sky.addColorStop(1, "#ffd08a");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#fff0b8";
  c.beginPath();
  c.arc(w * 0.72, h * 0.34, h * 0.13, 0, Math.PI * 2);
  c.fill();
  const hill = (color, points) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, h);
    for (const [px, py] of points) c.lineTo(px * w, py * h);
    c.lineTo(w, h);
    c.fill();
  };
  hill("#a5708a", [[0, 0.62], [0.2, 0.4], [0.36, 0.58], [0.58, 0.36], [0.8, 0.62], [1, 0.46]]);
  hill("#6f7a55", [[0, 0.74], [0.25, 0.6], [0.45, 0.72], [0.7, 0.56], [1, 0.72]]);
  // A fort on the near ridge.
  c.fillStyle = "#b9523a";
  c.fillRect(w * 0.1, h * 0.54, w * 0.24, h * 0.12);
  for (let i = 0; i < 4; i++) {
    const tx = w * (0.1 + i * 0.075);
    c.fillRect(tx, h * 0.49, w * 0.028, h * 0.1);
    c.beginPath();
    c.arc(tx + w * 0.014, h * 0.49, w * 0.022, Math.PI, 0);
    c.fill();
  }
  c.fillStyle = "#c68a55";
  c.fillRect(0, h * 0.72, w, h * 0.28);
  c.fillStyle = "#2f2a31";
  if (coach) {
    c.fillRect(0, h * 0.78, w, h * 0.18);
    c.fillStyle = "#fbbf24";
    for (let i = 0; i < 9; i++) c.fillRect(i * w * 0.12, h * 0.868, w * 0.06, h * 0.012);
    const left = w * 0.2;
    const width = w * 0.6;
    c.fillStyle = "#1e3a8a";
    c.beginPath();
    c.roundRect(left, h * 0.45, width, h * 0.37, [34, 70, 16, 16]);
    c.fill();
    c.fillStyle = "#cfe4ff";
    for (let i = 0; i < 5; i++) c.fillRect(left + width * (0.06 + i * 0.165), h * 0.5, width * 0.14, h * 0.14);
    c.fillStyle = "#f59e0b";
    c.fillRect(left, h * 0.68, width, h * 0.035);
    for (const at of [0.2, 0.8]) {
      c.fillStyle = "#17151a";
      c.beginPath();
      c.arc(left + width * at, h * 0.82, h * 0.085, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#cbd5e1";
      c.beginPath();
      c.arc(left + width * at, h * 0.82, h * 0.035, 0, Math.PI * 2);
      c.fill();
    }
  } else {
    c.beginPath();
    c.moveTo(w * 0.52, h * 0.72);
    c.lineTo(w * 0.57, h * 0.72);
    c.lineTo(w * 0.82, h);
    c.lineTo(w * 0.22, h);
    c.fill();
    c.strokeStyle = "#fbbf24";
    c.lineWidth = 7;
    c.setLineDash([22, 18]);
    c.beginPath();
    c.moveTo(w * 0.545, h * 0.73);
    c.lineTo(w * 0.52, h);
    c.stroke();
  }
  c.restore();
}

/** A shopfront: the name of the place over its photograph, with one line of news underneath. */
export function signPicture({ id, title, line, tint }, fonts, photo) {
  return canvasTexture(700, 680, (c, w, h) => {
    c.fillStyle = "#fff6e6";
    c.fillRect(0, 0, w, h);
    c.fillStyle = tint;
    c.fillRect(0, 0, w, 150);
    c.fillStyle = "#fff6e6";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const letters = (s) => `700 ${s}px ${fonts.display}`;
    c.font = letters(50);
    if (c.measureText(title).width > w - 60 && title.includes(" ")) {
      // A long name goes on two lines, split where they come out most even.
      const words = title.split(" ");
      const widest = (n) => Math.max(...[words.slice(0, n), words.slice(n)].map((part) => c.measureText(part.join(" ")).width));
      let cut = 1;
      for (let n = 2; n < words.length; n++) if (widest(n) < widest(cut)) cut = n;
      fitted(c, words.slice(0, cut).join(" "), w / 2, 48, w - 60, 54, letters);
      fitted(c, words.slice(cut).join(" "), w / 2, 108, w - 60, 54, letters);
    } else fitted(c, title, w / 2, 78, w - 60, 78, letters, 0.6);

    const top = 174;
    const height = 390;
    if (photo) {
      const scale = Math.max((w - 48) / photo.width, height / photo.height);
      const sw = (w - 48) / scale;
      const sh = height / scale;
      c.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) / 2, sw, sh, 24, top, w - 48, height);
    } else drawing(c, 24, top, w - 48, height, id === "vehicles");
    c.fillStyle = "#3b1d0c";
    fitted(c, line, w / 2, h - 58, w - 56, 46, (s) => `600 ${s}px ${fonts.sans}`);
  });
}

/** The sign over a road at the crossroads: a region, and what lies along it. */
export function roadSignPicture({ title, line, tint }, fonts) {
  return canvasTexture(760, 350, (c, w, h) => {
    c.fillStyle = tint;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#fff6e6";
    c.lineWidth = 8;
    c.strokeRect(16, 16, w - 32, h - 32);
    c.fillStyle = "#fff6e6";
    c.textAlign = "center";
    c.textBaseline = "middle";
    fitted(c, title, w / 2, 132, w - 90, 128, (s) => `700 ${s}px ${fonts.display}`);
    fitted(c, line, w / 2, 258, w - 80, 58, (s) => `600 ${s}px ${fonts.sans}`);
  });
}

/** The big board over the road. `rows` are [what, when, price]. */
export function boardPicture(rows, fonts) {
  return canvasTexture(1480, 600, (c, w, h) => {
    c.fillStyle = "#0d1526";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#f59e0b";
    c.lineWidth = 12;
    c.strokeRect(10, 10, w - 20, h - 20);
    c.textBaseline = "middle";
    c.fillStyle = "#fbbf24";
    c.textAlign = "left";
    c.font = `700 62px ${fonts.display}`;
    c.fillText("Departures", 52, 82);
    c.textAlign = "right";
    c.fillStyle = "#93c5fd";
    c.font = `600 34px ${fonts.sans}`;
    c.fillText("Jagdamba Travellers", w - 52, 82);
    c.fillStyle = "#24344f";
    c.fillRect(52, 138, w - 104, 3);
    const list = rows.length ? rows.slice(0, 5) : [["New trips are being planned", "Ask us", ""]];
    list.forEach(([what, when, price], i) => {
      const y = 196 + i * 84;
      c.textAlign = "left";
      c.fillStyle = "#f1f5fc";
      fitted(c, what, 52, y, 760, 46, (s) => `600 ${s}px ${fonts.sans}`);
      c.fillStyle = "#93c5fd";
      fitted(c, when, 852, y, 300, 40, (s) => `500 ${s}px ${fonts.sans}`);
      c.textAlign = "right";
      c.fillStyle = "#fbbf24";
      fitted(c, price, w - 52, y, 270, 46, (s) => `700 ${s}px ${fonts.sans}`);
    });
  });
}

/** An Indian kilometre stone: white, with a painted head. */
export function stonePicture(title, line, fonts) {
  return canvasTexture(420, 520, (c, w, h) => {
    c.fillStyle = "#f8f5ec";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#f5b301";
    c.fillRect(0, 0, w, 176);
    c.fillStyle = "#1f2937";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const letters = (s) => `700 ${s}px ${fonts.display}`;
    c.font = letters(46);
    if (c.measureText(title).width > w - 40 && title.includes(" ")) {
      const cut = title.lastIndexOf(" ");
      fitted(c, title.slice(0, cut), w / 2, 62, w - 36, 54, letters, 0.4);
      fitted(c, title.slice(cut + 1), w / 2, 122, w - 36, 54, letters, 0.4);
    } else fitted(c, title, w / 2, 104, w - 40, 66, letters, 0.4);
    const words = line.split(" ");
    c.font = `600 40px ${fonts.sans}`;
    const lines = [""];
    for (const word of words) {
      const next = `${lines[lines.length - 1]} ${word}`.trim();
      if (c.measureText(next).width > w - 60 && lines[lines.length - 1]) lines.push(word);
      else lines[lines.length - 1] = next;
    }
    lines.slice(0, 4).forEach((text, i) => c.fillText(text, w / 2, 262 + i * 56));
  });
}

/** A painted board with one short word or two. */
export function plate(text, fonts, { width = 512, height = 128, paper = "#0b1828", ink = "#fbbf24" } = {}) {
  return canvasTexture(width, height, (c, w, h) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, w, h);
    c.fillStyle = ink;
    c.textAlign = "center";
    c.textBaseline = "middle";
    fitted(c, text, w / 2, h / 2 + 4, w - 36, h * 0.52, (s) => `700 ${s}px ${fonts.display}`);
  });
}

/** The road: tarmac, edge lines and the broken yellow line down the middle. */
export function roadPicture() {
  return canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = "#3a3438";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const tone = 46 + ((i * 37) % 34);
      c.fillStyle = `rgb(${tone} ${tone - 4} ${tone})`;
      c.fillRect((i * 193) % w, (i * 71) % h, 3, 3);
    }
    c.fillStyle = "#e8ddc4";
    c.fillRect(14, 0, 9, h);
    c.fillRect(w - 23, 0, 9, h);
    c.fillStyle = "#f5b301";
    c.fillRect(w / 2 - 7, 40, 14, h / 2);
  });
}
