import type { KitContent } from "./experience-kit";
export type KitArtwork = {
  content: KitContent;
  color: string;
  photo?: string;
  logo?: string;
  qr?: string;
  listLabel?: string;
  slide: number;
  format: "tv" | "print" | "social";
};
const esc = (s: string) =>
  s.replace(
    /[<>&"']/g,
    (c) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]!,
  );
const imageData = (s?: string) =>
  s && /^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(s)
    ? s
    : "";
function lines(text: string, max: number) {
  const result: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (let word of paragraph.split(/\s+/)) {
      if (line && line.length + word.length + 1 > max) {
        result.push(line);
        line = "";
      }
      while (word.length > max) {
        result.push(word.slice(0, max));
        word = word.slice(max);
      }
      line += (line ? " " : "") + word;
    }
    if (line) result.push(line);
  }
  return result;
}
function text(
  value: string,
  x: number,
  y: number,
  size: number,
  color: string,
  width: number,
  serif = false,
  maxLines = 3,
) {
  let fitted = size;
  let wrapped = lines(value, Math.max(8, Math.floor(width / (fitted * 0.64))));
  while (wrapped.length > maxLines && fitted > size * 0.5) {
    fitted -= 1;
    wrapped = lines(value, Math.max(8, Math.floor(width / (fitted * 0.64))));
  }
  const visible = wrapped.slice(0, maxLines);
  if (wrapped.length > maxLines)
    visible[maxLines - 1] = visible[maxLines - 1].slice(0, -1) + "…";
  return `<text x="${x}" y="${y}" font-family="${serif ? "Georgia,serif" : "Arial,sans-serif"}" font-size="${fitted}" fill="${color}">${visible.map((line, i) => `<tspan x="${x}" dy="${i ? fitted * 1.22 : 0}">${esc(line)}</tspan>`).join("")}</text>`;
}
export function kitSvg({
  content: c,
  color,
  photo,
  logo,
  qr,
  listLabel,
  slide,
  format,
}: KitArtwork) {
  const ink = /^#[0-9a-f]{6}$/i.test(color) ? color : "#183e32";
  const tv = format === "tv",
    w = tv ? 1920 : 1200,
    h = tv ? 1080 : format === "social" ? 1500 : 1553;
  const pad = tv ? 76 : 70,
    paper = "#f8f5ed",
    muted = "#62665d";
  const p = imageData(photo),
    l = imageData(logo),
    q = imageData(qr);
  const rect = (
    x: number,
    y: number,
    width: number,
    height: number,
    fill: string,
    r = 0,
  ) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" fill="${fill}"/>`;
  const photoAt = (x: number, y: number, width: number, height: number) =>
    rect(x, y, width, height, ink) +
    (p
      ? `<image href="${p}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"/>`
      : "");
  const rule = (x: number, y: number, width: number, stroke = "#d5d8cd") =>
    `<path d="M${x} ${y}h${width}" stroke="${stroke}"/>`;
  const brand = (light = false) =>
    l
      ? `<image href="${l}" x="${pad}" y="48" width="240" height="76" preserveAspectRatio="xMinYMid meet"/>`
      : text(
          c.business,
          pad,
          99,
          30,
          light ? "#ffffff" : ink,
          slide === 0 && tv ? 498 : w - pad * 2,
          false,
          2,
        );
  let body = "";
  if (slide === 0) {
    if (tv) {
      body += photoAt(0, 0, 650, h) + rect(0, 0, 650, h, "url(#shade)");
      body += brand(true) + rule(pad, 148, 498, "#ffffff50");
      body += text(c.location, pad, 240, 18, "#ffffff", 490, false, 3);
      body += text(c.heading, pad, 420, 69, "#ffffff", 495, true, 5);
      body += text(c.footer, pad, 910, 23, "#ffffff", 480, false, 4);
      body += text(listLabel || "THE COLLECTION", 728, 103, 18, ink, 1000);
      c.rows.slice(0, 6).forEach((r, i) => {
        const y = 180 + i * 154;
        body += text(r.title, 728, y, 38, ink, 700, true, 2);
        body += text(r.detail, 1505, y, 27, ink, 340, false, 2);
        body +=
          text(r.note, 728, y + 85, 23, muted, 1105, false, 1) +
          rule(728, y + 105, 1110);
      });
    } else {
      body +=
        photoAt(0, 0, w, 420) + rect(0, 0, w, 420, "url(#shade)") + brand(true);
      body += text(c.heading, pad, 240, 70, "#ffffff", w - pad * 2, true, 2);
      c.rows.slice(0, 6).forEach((r, i) => {
        const y = 510 + i * 145;
        body +=
          text(r.title, pad, y, 36, ink, 700, true, 2) +
          text(r.detail, 835, y, 25, ink, 300, false, 2) +
          text(r.note, pad, y + 82, 24, muted, w - pad * 2, false, 1) +
          rule(pad, y + 108, w - pad * 2);
      });
      body += text(c.footer, pad, h - 58, 23, muted, w - pad * 2, false, 2);
    }
  } else if (slide === 1) {
    body += photoAt(0, 0, w, h) + rect(0, 0, w, h, "url(#shade)") + brand(true);
    body += rule(pad, 149, w - pad * 2, "#ffffff50");
    body += text(
      c.location,
      pad,
      tv ? 254 : 280,
      22,
      "#ffffff",
      tv ? 1080 : 1000,
      false,
      2,
    );
    body += text(
      c.featureTitle,
      pad,
      tv ? 430 : 500,
      tv ? 88 : 90,
      "#ffffff",
      tv ? 1120 : 1060,
      true,
      3,
    );
    body += text(
      c.featureBody,
      pad,
      tv ? 730 : 960,
      31,
      "#ffffff",
      tv ? 970 : 1000,
      false,
      4,
    );
    body += rect(pad, h - 153, tv ? 1100 : w - pad * 2, 88, paper, 44);
    body += text(
      c.featureDetail,
      pad + 36,
      h - 100,
      29,
      ink,
      tv ? 1020 : w - pad * 2 - 72,
      false,
      1,
    );
  } else {
    body += brand() + rule(pad, 149, w - pad * 2);
    const leftWidth = tv ? 1020 : w - pad * 2;
    body += text(
      c.welcomeTitle,
      pad,
      tv ? 290 : 270,
      tv ? 76 : 66,
      ink,
      leftWidth,
      true,
      2,
    );
    c.notes.slice(0, 3).forEach((note, i) => {
      const y = (tv ? 510 : 510) + i * (tv ? 137 : 140);
      body +=
        `<circle cx="${pad + 25}" cy="${y - 10}" r="25" fill="${ink}"/>` +
        text(String(i + 1), pad + 17, y - 1, 22, paper, 30);
      body += text(note, pad + 75, y, 30, ink, leftWidth - 100, false, 3);
    });
    const cardX = tv ? 1240 : pad,
      cardY = tv ? 215 : 980,
      cardW = tv ? 600 : w - pad * 2,
      cardH = tv ? 720 : h - 1050;
    body += rect(cardX, cardY, cardW, cardH, ink, 30);
    const qrSize = tv ? 300 : 260,
      qrX = tv ? cardX + 150 : cardX + 52,
      qrY = tv ? cardY + 65 : cardY + 65;
    if (q) {
      body +=
        rect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, "#ffffff", 14) +
        `<image href="${q}" x="${qrX}" y="${qrY}" width="${qrSize}" height="${qrSize}"/>`;
      body += text(
        c.qrLabel,
        tv ? cardX + 62 : cardX + 370,
        tv ? cardY + 480 : cardY + 137,
        42,
        paper,
        tv ? 476 : 610,
        true,
        3,
      );
      body += text(
        "Scan with your phone",
        tv ? cardX + 62 : cardX + 370,
        tv ? cardY + 625 : cardY + 320,
        23,
        "#ffffff",
        tv ? 476 : 610,
        false,
        2,
      );
    } else {
      body += text(
        c.qrLabel,
        cardX + 55,
        cardY + 110,
        48,
        paper,
        cardW - 110,
        true,
        3,
      );
      body += text(
        "Ask our team. We’re happy to help.",
        cardX + 55,
        cardY + (tv ? 350 : 300),
        30,
        paper,
        cardW - 110,
        false,
        3,
      );
    }
    if (tv) body += text(c.footer, pad, h - 58, 23, muted, 1100, false, 2);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="shade" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#101c17" stop-opacity=".79"/><stop offset="1" stop-color="#101c17" stop-opacity=".45"/></linearGradient></defs>${rect(0, 0, w, h, paper)}${body}</svg>`;
}
