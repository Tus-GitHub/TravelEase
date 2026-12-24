// Lettering for the Hi-Fi view: shop signs, the departures board and the milestones, painted on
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
function fitted(context, text, x, y, max, size, font) {
  let px = size;
  context.font = font(px);
  while (px > size * 0.7 && context.measureText(text).width > max) context.font = font((px -= 2));
  let shown = text;
  while (shown.length > 1 && context.measureText(shown === text ? shown : `${shown}…`).width > max) shown = shown.slice(0, -1);
  context.fillText(shown === text ? shown : `${shown.trimEnd()}…`, x, y);
}

/** A shopfront: the name of the place over its photograph, with one line of news underneath. */
export function signPicture({ title, line, tint }, fonts, photo) {
  return canvasTexture(700, 680, (c, w, h) => {
    c.fillStyle = "#fff6e6";
    c.fillRect(0, 0, w, h);
    c.fillStyle = tint;
    c.fillRect(0, 0, w, 150);
    c.fillStyle = "#fff6e6";
    c.textAlign = "center";
    c.textBaseline = "middle";
    fitted(c, title, w / 2, 78, w - 60, 78, (s) => `700 ${s}px ${fonts.display}`);

    const top = 174;
    const height = 390;
    if (photo) {
      const scale = Math.max((w - 48) / photo.width, height / photo.height);
      const sw = (w - 48) / scale;
      const sh = height / scale;
      c.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) / 2, sw, sh, 24, top, w - 48, height);
    } else {
      const sky = c.createLinearGradient(0, top, 0, top + height);
      sky.addColorStop(0, "#1e3a8a");
      sky.addColorStop(1, "#f59e0b");
      c.fillStyle = sky;
      c.fillRect(24, top, w - 48, height);
      // Hills and a road, for a shop with no photograph yet.
      c.fillStyle = "#172554";
      c.beginPath();
      c.moveTo(24, top + height);
      c.lineTo(230, top + 190);
      c.lineTo(340, top + 280);
      c.lineTo(500, top + 150);
      c.lineTo(w - 24, top + height);
      c.fill();
      c.fillStyle = "#fbbf24";
      c.beginPath();
      c.moveTo(w / 2 - 14, top + 290);
      c.lineTo(w / 2 + 14, top + 290);
      c.lineTo(w / 2 + 90, top + height);
      c.lineTo(w / 2 - 90, top + height);
      c.fill();
    }
    c.fillStyle = "#3b1d0c";
    fitted(c, line, w / 2, h - 58, w - 56, 46, (s) => `600 ${s}px ${fonts.sans}`);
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
    fitted(c, title, w / 2, 104, w - 40, 66, (s) => `700 ${s}px ${fonts.display}`);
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
