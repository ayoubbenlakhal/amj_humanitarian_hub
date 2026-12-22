export const key = "amj.treasury.v1";
export const kinds = {
  dues: "Cotisation",
  gift: "Don",
  income: "Autre recette",
  expense: "Dépense",
  opening: "Solde initial",
};
export const methods = ["Espèces", "Virement", "Chèque", "Carte"];
export function cents(input) {
  const value = String(input).trim().replace(",", ".");
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(value))
    throw Error("Montant positif attendu, avec deux décimales maximum.");
  const [whole, fraction = ""] = value.split(".");
  const n = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!n) throw Error("Le montant doit être supérieur à zéro.");
  return n;
}
export const format = (n) =>
  (n / 100).toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " MAD";
export const dateFR = (s) => s.split("-").reverse().join("/");
export const signed = (r) => (r.kind === "expense" ? -r.amount : r.amount);
export function summary(rows) {
  const t = { income: 0, expense: 0, dues: 0, opening: 0, cash: 0, bank: 0 };
  for (const r of rows) {
    if (r.voidReason) continue;
    if (r.kind === "dues") t.dues += r.amount;
    t[["opening", "expense"].includes(r.kind) ? r.kind : "income"] += r.amount;
    t[r.method === "Espèces" ? "cash" : "bank"] += signed(r);
  }
  return { ...t, balance: t.cash + t.bank };
}
export function validate(rows) {
  if (!Array.isArray(rows) || rows.length > 100000)
    throw Error("Format de journal invalide.");
  const ids = new Set(),
    payments = new Set();
  for (const r of rows) {
    if (
      !r ||
      typeof r.id !== "string" ||
      !/^AMJ-\d{4}-[A-F0-9]{12}$/.test(r.id) ||
      ids.has(r.id) ||
      !Number.isSafeInteger(r.amount) ||
      r.amount < 1 ||
      r.amount > 9999999999 ||
      !Object.hasOwn(kinds, r.kind) ||
      !methods.includes(r.method) ||
      !["date", "party", "label", "member", "year", "voidReason", "kind"].every(
        (k) => typeof r[k] === "string" && r[k].length <= 160,
      ) ||
      !r.label.trim() ||
      !r.party.trim() ||
      !/^\d{4}-\d\d-\d\d$/.test(r.date) ||
      !Number.isFinite(Date.parse(r.date)) ||
      new Date(r.date).toISOString().slice(0, 10) !== r.date ||
      (r.voidReason && !r.voidReason.trim())
    )
      throw Error("Opération invalide. Vérifiez les champs et le fichier.");
    ids.add(r.id);
    if (r.kind === "dues") {
      if (!r.member || !/^\d{4}$/.test(r.year))
        throw Error("Indiquez la carte et l’année de cotisation.");
      const ref = r.member + "/" + r.year;
      if (!r.voidReason && payments.has(ref))
        throw Error(
          "Cotisation déjà enregistrée pour cette carte et cette année.",
        );
      if (!r.voidReason) payments.add(ref);
    }
  }
  return rows;
}
export function read(storage) {
  return validate(JSON.parse(storage.getItem(key) || "[]"));
}
export function commit(storage, before, next) {
  validate(next);
  if (JSON.stringify(read(storage)) !== JSON.stringify(before))
    throw Error("Le journal a changé. Rechargez la page pour continuer.");
  storage.setItem(key, JSON.stringify(next));
}
export function makeRow(form, card, today) {
  const data = Object.fromEntries(form);
  const member = data.kind === "dues";
  if (member && (!card || card.disabled))
    throw Error("Choisissez une carte non suspendue.");
  if (data.date > today)
    throw Error("Les opérations futures ne sont pas comptabilisées.");
  const suffix = Array.from(crypto.getRandomValues(new Uint8Array(6)), (v) =>
    v.toString(16).padStart(2, "0"),
  )
    .join("")
    .toUpperCase();
  return {
    id: "AMJ-" + data.date.slice(0, 4) + "-" + suffix,
    kind: data.kind,
    amount: cents(data.amount),
    date: data.date,
    method: data.method,
    party: member ? card.name : data.party.trim(),
    label: member ? "Cotisation " + data.year : data.label.trim(),
    member: member ? card.id : "",
    year: member ? data.year : "",
    voidReason: "",
  };
}
export function csv(rows) {
  const quote = (v) =>
    '"' +
    String(v)
      .replace(/^(?=\s*[-+=@])/, "'")
      .replaceAll('"', '""') +
    '"';
  const header = [
    "Référence",
    "Date",
    "Type",
    "Libellé",
    "Tiers",
    "Carte",
    "Année",
    "Mode",
    "Entrée MAD",
    "Sortie MAD",
    "Statut",
    "Motif",
  ];
  const lines = rows.map((r) => {
    const n = (r.amount / 100).toFixed(2).replace(".", ",");
    return [
      r.id,
      r.date,
      kinds[r.kind],
      r.label,
      r.party,
      r.member,
      r.year,
      r.method,
      r.kind !== "expense" && !r.voidReason ? n : "",
      r.kind === "expense" && !r.voidReason ? n : "",
      r.voidReason ? "Annulée" : "Validée",
      r.voidReason,
    ];
  });
  return (
    "\ufeff" +
    [header, ...lines].map((row) => row.map(quote).join(";")).join("\r\n")
  );
}
