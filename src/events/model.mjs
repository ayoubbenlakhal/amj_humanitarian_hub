export const eventsKey = "amj.events.v1";
export function localNow(at = new Date()) {
  const parts = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Casablanca",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (k) => parts.find((p) => p.type === k).value;
  return (
    get("year") +
    "-" +
    get("month") +
    "-" +
    get("day") +
    "T" +
    get("hour") +
    ":" +
    get("minute")
  );
}
export function readEvents() {
  try {
    const rows = JSON.parse(localStorage.getItem(eventsKey) || "[]");
    if (
      !Array.isArray(rows) ||
      !rows.every(
        (r) =>
          r &&
          typeof r.title === "string" &&
          typeof r.city === "string" &&
          typeof r.id === "string" &&
          /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(r.when) &&
          Number.isInteger(r.limit) &&
          Array.isArray(r.guests) &&
          r.guests.every(
            (g) => g && typeof g.id === "string" && typeof g.name === "string",
          ),
      )
    )
      return null;
    return rows;
  } catch {
    return null;
  }
}
export function sortEvents(list) {
  return [...list].sort((a, b) => a.when.localeCompare(b.when));
}
export function label(when) {
  return (
    new Date(when.slice(0, 10) + "T12:00:00Z").toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }) +
    " · " +
    when.slice(11)
  );
}
export function monthDays(month) {
  const [y, m] = month.split("-").map(Number);
  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [
    ...Array(offset).fill(null),
    ...Array.from(
      { length: count },
      (_, i) => month + "-" + String(i + 1).padStart(2, "0"),
    ),
  ];
}
export function valid(card, event) {
  const day = event.when.slice(0, 10);
  return card && !card.disabled && card.start <= day && card.end >= day;
}
export function register(event, card) {
  if (!card) throw Error("Carte absente du registre local.");
  if (!valid(card, event))
    throw Error(
      "Carte suspendue ou hors période de validité à la date de l’événement.",
    );
  if (event.guests.some((g) => g.id === card.id))
    throw Error("Cette personne est déjà inscrite.");
  if (event.guests.length >= event.limit)
    throw Error("Toutes les places sont prises.");
  return {
    ...event,
    guests: [...event.guests, { id: card.id, name: card.name, present: false }],
  };
}
export function csv(event) {
  const quote = (s) =>
    '"' +
    String(s)
      .replace(/^(?=\s*[-+=@])/, "'")
      .replaceAll('"', '""') +
    '"';
  return (
    "\ufeff" +
    [
      ["Événement", "Date", "Ville", "Carte", "Nom", "Présence"],
      ...event.guests.map((g) => [
        event.title,
        event.when,
        event.city,
        g.id,
        g.name,
        g.present ? "Oui" : "Non",
      ]),
    ]
      .map((row) => row.map(quote).join(";"))
      .join("\r\n")
  );
}
