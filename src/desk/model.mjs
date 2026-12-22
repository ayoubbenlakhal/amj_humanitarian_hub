import { localNow, readEvents, sortEvents } from "../events/model.mjs";
import { summary, read } from "../treasury/ledger.mjs";
export function snapshot() {
  const issues = [];
  let ledger = [],
    cards = [];
  try {
    ledger = read(localStorage);
  } catch {
    issues.push("Journal inaccessible");
  }
  try {
    const data = JSON.parse(localStorage.getItem("amj.cards.v1") || "[]");
    if (
      !Array.isArray(data) ||
      data.some(
        (c) =>
          !c ||
          typeof c.id !== "string" ||
          typeof c.end !== "string" ||
          typeof c.start !== "string",
      )
    )
      throw Error();
    cards = data.map(({ id, start, end, disabled }) => ({
      id,
      start,
      end,
      disabled,
    }));
  } catch {
    issues.push("Cartes inaccessibles");
  }
  const events = readEvents();
  if (!events) issues.push("Agenda inaccessible");
  return compute({ cards, ledger, events: events || [], issues }, localNow());
}
export function compute({ cards, ledger, events, issues = [] }, now) {
  const today = now.slice(0, 10),
    year = now.slice(0, 4);
  const active = cards.filter(
    (c) => !c.disabled && c.start <= today && c.end >= today,
  );
  const paid = new Set(
    ledger
      .filter((r) => !r.voidReason && r.kind === "dues" && r.year === year)
      .map((r) => r.member),
  );
  const due = active.filter((c) => !paid.has(c.id)).length;
  const expires = active.filter(
    (c) => Date.parse(c.end) - Date.parse(today) <= 30 * 86400000,
  ).length;
  const upcoming = sortEvents(events).filter((e) => e.when >= now);
  const reminders = [];
  for (const e of upcoming.filter(
    (e) => Date.parse(e.when.slice(0, 10)) - Date.parse(today) <= 7 * 86400000,
  )) {
    reminders.push([
      e.title +
        " · " +
        e.when.slice(0, 10).split("-").reverse().join("/") +
        " à " +
        e.when.slice(11),
      "/agenda?id=" + encodeURIComponent(e.id),
    ]);
  }
  if (expires)
    reminders.push([
      expires + " carte(s) à renouveler sous 30 jours",
      "/cartes",
    ]);
  if (due && !issues.includes("Journal inaccessible"))
    reminders.push([
      due + " carte(s) active(s) sans cotisation enregistrée en " + year,
      "/tresorerie?vue=cotisations",
    ]);
  return {
    issues,
    active,
    ledger,
    upcoming,
    reminders,
    totals: summary(ledger),
    today,
  };
}
export function months(ledger, today, n) {
  const start = new Date(today.slice(0, 7) + "-01T12:00Z");
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(start);
    d.setUTCMonth(d.getUTCMonth() + i - n + 1);
    const key = d.toISOString().slice(0, 7);
    return {
      key,
      label: d.toLocaleDateString("fr-FR", { month: "short", timeZone: "UTC" }),
      ...summary(ledger.filter((r) => r.date.startsWith(key))),
    };
  });
}
