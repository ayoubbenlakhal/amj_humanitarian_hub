import QRCode from "qrcode";
export const palette = {
  AMJ: ["#430e10", "#801e20", "#f1dcd8"],
  Atlas: ["#073f39", "#14685b", "#fac779"],
  Medina: ["#65261e", "#ac4d32", "#ffda99"],
  Océan: ["#102b47", "#125777", "#bfe8df"],
};
export function today() {
  const date = new Date();
  return new Date(date - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function status(card) {
  if (card.disabled) return "Suspendue";
  if (card.end < today()) return "Expirée";
  if (card.start > today()) return "À venir";
  return "Active";
}
export function reference(value) {
  return value
    .trim()
    .toUpperCase()
    .replace(/^AMJ:CARTE:/, "");
}
export function render(c, card, photo, draft = false, logo = null) {
  const [dark, light, gold] = palette[card.theme];
  const bg = c.createLinearGradient(0, 0, 1400, 800);
  bg.addColorStop(0, dark);
  bg.addColorStop(1, light);
  c.fillStyle = bg;
  c.fillRect(0, 0, 1360, 856);
  function rose(x, y, r) {
    c.save();
    c.translate(x, y);
    for (let j = 0; j < 16; j++) {
      c.rotate(Math.PI / 8);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(r * 0.65, -r * 0.18);
      c.lineTo(r, 0);
      c.lineTo(r * 0.65, r * 0.18);
      c.closePath();
      c.stroke();
    }
    c.restore();
  }
  c.strokeStyle = gold;
  c.lineWidth = 2;
  c.globalAlpha = 0.19;
  rose(1130, 80, 480);
  rose(1130, 80, 310);
  rose(5, 850, 280);
  c.globalAlpha = 1;
  function text(value, x, y, size, width, color = "white", weight = 600) {
    c.font = weight + " " + size + 'px "Manrope Variable", Arial, sans-serif';
    c.fillStyle = color;
    c.fillText(value, x, y, width);
  }
  function rule(y) {
    c.fillStyle = "#ffffff42";
    c.fillRect(68, y, 1224, 2);
  }
  c.lineWidth = 5;
  if (logo) {
    c.fillStyle="#fff"; c.fillRect(68,18,188,164);
    c.drawImage(logo,57,69,340,300,71,20,182,160);
  }
  text("Association Ambition Jeunes", 283, 100, 39, 565, "#fff", 800);
  text("M A R O C", 285, 149, 25, 186, gold);
  text("CARTE DE MEMBRE", 890, 121, 35, 404, gold, 800);
  rule(198);
  c.save();
  c.beginPath();
  c.arc(209, 412, 139, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = "#ffffff20";
  c.fillRect(68, 270, 282, 285);
  if (photo) c.drawImage(photo, 69, 272, 280, 280);
  else {
    c.textAlign = "center";
    text(
      card.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((v) => Array.from(v)[0])
        .join("")
        .toUpperCase() || "AM",
      209,
      444,
      95,
      225,
      gold,
      800,
    );
    c.textAlign = "start";
  }
  c.restore();
  c.strokeStyle = gold;
  c.lineWidth = 4;
  c.stroke();
  text(card.role.toUpperCase(), 392, 321, 29, 510, gold);
  text(card.name.trim() || "Nom du membre", 390, 415, 58, 510, "#fff", 800);
  text(card.city.trim() || "Ville", 390, 484, 38, 510);
  const qr = QRCode.create("AMJ:CARTE:" + card.id, {
    errorCorrectionLevel: "M",
  }).modules;
  const u = Math.floor(360 / (qr.size + 8)),
    side = u * (qr.size + 8),
    left = 1115 - Math.floor(side / 2),
    top = 421 - Math.floor(side / 2);
  c.fillStyle = "#fff";
  c.fillRect(left, top, side, side);
  c.fillStyle = "#091e1c";
  for (let y = 0; y < qr.size; y++)
    for (let x = 0; x < qr.size; x++)
      if (qr.get(y, x)) c.fillRect(left + (x + 4) * u, top + (y + 4) * u, u, u);
  rule(632);
  const date = (s) => (s ? s.split("-").reverse().join("/") : "—");
  for (const [label, value, x, w] of [
    ["N° ADHÉRENT", card.id, 68, 500],
    ["DÉBUT", date(card.start), 632, 260],
    ["FIN", date(card.end), 972, 300],
  ]) {
    text(label, x, 706, 25, w, gold, 700);
    text(value, x, 762, 36, w);
  }
  text(
    draft ? "APERÇU  /  NON ENREGISTRÉ" : "AMJ MAROC   •   REGISTRE LOCAL",
    68,
    822,
    22,
    620,
    gold,
    600,
  );
  if (!draft && status(card) !== "Active")
    text(status(card).toUpperCase(), 950, 822, 30, 325, gold, 800);
}
