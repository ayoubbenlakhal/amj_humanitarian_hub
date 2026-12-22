import { format, dateFR, kinds } from "./ledger.mjs";
// Render text with the local browser fonts for French and Arabic member names.
export function drawReceipt(ctx, row, logo) {
  const burgundy = "#661917";
  function text(value, x, y, size, width, color = "#342728", bold = 500) {
    ctx.fillStyle = color;
    ctx.font = bold + " " + size + 'px "Manrope Variable",Arial,sans-serif';
    ctx.fillText(value, x, y, width);
  }
  function block(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  block(0, 0, 1200, 1697, "white");
  block(0, 0, 1200, 23, burgundy);
  ctx.drawImage(logo, 56, 42, 252, 252);
  text("Association Ambition Jeunes", 337, 151, 44, 780, burgundy, 800);
  text("AMJ   /   MAROC", 339, 203, 24, 650, "#746564", 700);
  block(80, 302, 1040, 2, "#e5dad9");
  const title =
    row.kind === "expense"
      ? "Bon de dépense"
      : row.kind === "opening"
        ? "Report de solde"
        : "Reçu de paiement";
  text(title, 80, 416, 64, 1030, burgundy, 800);
  text(row.id, 80, 480, 30, 700);
  text(dateFR(row.date), 910, 480, 30, 225);
  block(80, 550, 1040, 190, "#f7efee");
  text("MONTANT", 118, 611, 24, 900, burgundy, 700);
  text(format(row.amount), 116, 693, 68, 960, burgundy, 800);
  const pairs = [
    ["Nature", kinds[row.kind]],
    [
      row.kind === "expense"
        ? "Bénéficiaire"
        : row.kind === "opening"
          ? "Compte"
          : "Versé par",
      row.party,
    ],
    ["Libellé", row.label],
    ["Mode", row.method],
  ];
  if (row.member) pairs.push(["Carte", row.member]);
  pairs.forEach(([k, v], i) => {
    const y = 843 + i * 94;
    text(k, 80, y, 28, 270, "#736868");
    text(v, 372, y, 32, 746, "#362727", 700);
    block(80, y + 29, 1040, 2, "#e8e1e1");
  });
  text("Signature du responsable", 80, 1410, 28, 750, burgundy, 700);
  block(80, 1560, 1040, 2, "#e5dad9");
  text(
    "Journal local AMJ · Document interne · Sans valeur de reçu fiscal",
    80,
    1620,
    24,
    1030,
    "#6b6060",
  );
  if (row.voidReason) text("ANNULÉ", 740, 1410, 56, 340, burgundy, 800);
}
export async function downloadReceipt(row) {
  const [{ jsPDF }, logo] = await Promise.all([
    import("jspdf"),
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(Error("Logo AMJ introuvable."));
      img.src = "/amj.webp";
    }),
    document.fonts.ready,
  ]);
  const sheet = document.createElement("canvas");
  sheet.width = 1200;
  sheet.height = 1697;
  drawReceipt(sheet.getContext("2d"), row, logo);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  doc.addImage(sheet.toDataURL("image/jpeg", 0.96), "JPEG", 0, 0, 210, 297);
  doc.save(row.id + ".pdf");
}
