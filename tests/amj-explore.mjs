import assert from "node:assert/strict";
import {
  group,
  place,
  cityName,
  cityKey,
  timeline,
} from "../src/explore/places.mjs";
const rows = [
  { city: "Fès", date: "2027-02-01", title: "C" },
  { city: "فاس", date: "2026-06-10", title: "B" },
  { city: "Autre ville", date: "2026-05-01", title: "A" },
];
assert.equal(group(rows).length, 2);
assert.equal(cityName("fes", true), "فاس");
assert.equal(cityName("الدار البيضاء", false), "Casablanca");
assert.equal(cityKey("Béni Mellal"), cityKey("beni-mellal"));
assert.equal(place("Autre ville"), undefined);
assert.equal(cityName("Autre ville", true), "Autre ville");
assert.deepEqual(
  timeline(rows, "", "").map((p) => p.title),
  ["A", "B", "C"],
);
assert.deepEqual(timeline(rows, cityKey("Fes"), "2026"), [rows[1]]);
assert.equal(timeline(rows, "", "2025").length, 0);
assert.equal(rows[0].title, "C");
for (const city of [
  "Marrakech",
  "Rabat",
  "Taroudant",
  "Casablanca",
  "Agadir",
  "Azilal",
  "Dakhla",
  "Tanger",
]) {
  const { x, y } = place(city);
  assert.ok(x > 0 && x < 524 && y > 0 && y < 486);
}
console.log("AMJ · Villes, filtres et chronologie OK");
