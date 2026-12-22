import { strict as assert } from "node:assert";
import {
  cents,
  validate,
  commit,
  read,
  makeRow,
  summary,
  csv,
} from "../src/treasury/ledger.mjs";
const day = "2026-12-22";
const member = { id: "AMJ-000000000001", name: "Membre test" };
function entry(kind, amount, method = "Espèces", year = "2026", card = member) {
  return makeRow(
    Object.entries({
      kind,
      date: day,
      method,
      year,
      amount,
      party: "Test",
      label: "Projet",
    }),
    card,
    day,
  );
}
assert.equal(cents("15,50"), 1550);
assert.equal(cents("0.10") + cents("0.20"), 30);
for (const a of ["1.000", "0", "-3", "NaN", "1e4", "0,00", ""])
  assert.throws(() => cents(a));
const dues = entry("dues", "150");
const gift = entry("gift", "240.75", "Virement");
const expense = entry("expense", "49,95");
const opening = entry("opening", "500");
const rows = [dues, gift, expense, opening];
assert.deepEqual(summary(rows), {
  income: 39075,
  dues: 15000,
  expense: 4995,
  opening: 50000,
  cash: 60005,
  bank: 24075,
  balance: 84080,
});
assert.throws(() => validate([...rows, entry("dues", "260")]), /déjà/);
assert.throws(
  () => entry("dues", "100", "Espèces", "2026", { ...member, disabled: true }),
  /suspendue/,
);
assert.throws(() => validate([gift, gift]));
assert.throws(() => validate([{ ...gift, amount: 1.7 }]));
assert.throws(() => validate([{ ...gift, date: "2026-02-30" }]));
assert.doesNotThrow(() =>
  validate([...rows, entry("dues", "120", "Carte", "2027")]),
);
const cancelled = { ...dues, voidReason: "Saisie incorrecte" };
assert.equal(summary([cancelled]).balance, 0);
assert.doesNotThrow(() => validate([cancelled, entry("dues", "135")]));
assert.match(csv([cancelled]), /Annulée/);
assert.match(csv([{ ...gift, label: "=TEST" }]), /'=TEST/);
const store = {
  getItem() {
    return this.value;
  },
  setItem(k, v) {
    this.value = v;
  },
};
commit(store, [], rows);
assert.deepEqual(read(store), rows);
assert.throws(() => commit(store, [], []), /changé/);
console.log("AMJ · Journal, sauvegardes, cotisations et soldes OK");
