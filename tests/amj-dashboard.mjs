import assert from "node:assert/strict";
import { compute, months } from "../src/desk/model.mjs";

const card = { id: "a", start: "2026-01-01", end: "2026-12-31" };
const cards = [
  card,
  { ...card, id: "b", disabled: true },
  { ...card, id: "c", end: "2026-12-21" },
  { ...card, id: "d", start: "2026-12-23" },
];
const events = ["2027-01-02", "2026-12-23", "2026-12-21"].map((date, i) => ({
  id: String(i), title: "Sortie", when: date + "T11:00",
}));
const view = (ledger, issues = []) =>
  compute({ cards, ledger, events, issues }, "2026-12-22T10:00");
const paths = (...args) => view(...args).reminders.map(([, path]) => path);
assert.deepEqual(view([]).active, [card]);
assert.deepEqual(view([]).upcoming.map(e => e.id), ["1", "0"]);
assert.deepEqual(paths([]), ["/agenda?id=1", "/cartes", "/tresorerie?vue=cotisations"]);
assert.equal(paths([], ["Journal inaccessible"]).length, 2);

const dues = { kind: "dues", date: "2026-12-22", amount: 12500,
  member: "a", year: "2026", method: "Espèces" };
assert.equal(paths([{ ...dues, voidReason: "Erreur" }]).length, 3);
assert.equal(paths([{ ...dues, year: "2025" }]).length, 3);
const ledger = [
  { kind: "opening", amount: 5000, date: "2026-11-01", method: "Espèces" },
  dues,
  { kind: "expense", amount: 2500, date: "2027-01-02", method: "Espèces" },
];
assert.deepEqual(paths(ledger), ["/agenda?id=1", "/cartes"]);
assert.equal(view(ledger).totals.balance, 15000);
assert.deepEqual(months(ledger, "2027-01-20", 3).map(m => [m.key, m.income, m.expense]),
  [["2026-11", 0, 0], ["2026-12", 12500, 0], ["2027-01", 0, 2500]]);
console.log("Dashboard OK");
