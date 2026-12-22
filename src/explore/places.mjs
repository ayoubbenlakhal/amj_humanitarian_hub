// Repères approximatifs pour une carte illustrative, sans géocodage externe.
const points = [
  ["Tanger", "طنجة", 35.76, -5.81],
  ["Tétouan", "تطوان", 35.57, -5.37],
  ["Chefchaouen", "شفشاون", 35.17, -5.27],
  ["Nador", "الناظور", 35.17, -2.93],
  ["Al Hoceïma", "الحسيمة", 35.25, -3.93],
  ["Oujda", "وجدة", 34.68, -1.91],
  ["Kénitra", "القنيطرة", 34.26, -6.58],
  ["Salé", "سلا", 34.05, -6.8],
  ["Rabat", "الرباط", 34.02, -6.84],
  ["Casablanca", "الدار البيضاء", 33.57, -7.59],
  ["Mohammedia", "المحمدية", 33.69, -7.38],
  ["El Jadida", "الجديدة", 33.23, -8.5],
  ["Fès", "فاس", 34.03, -5],
  ["Meknès", "مكناس", 33.9, -5.55],
  ["Ifrane", "إفران", 33.53, -5.11],
  ["Taza", "تازة", 34.21, -4.01],
  ["Khouribga", "خريبكة", 32.88, -6.91],
  ["Settat", "سطات", 33, -7.62],
  ["Safi", "آسفي", 32.3, -9.24],
  ["Béni Mellal", "بني ملال", 32.34, -6.36],
  ["Azilal", "أزيلال", 31.96, -6.57],
  ["Marrakech", "مراكش", 31.63, -8],
  ["Essaouira", "الصويرة", 31.51, -9.77],
  ["Agadir", "أكادير", 30.42, -9.6],
  ["Taroudant", "تارودانت", 30.47, -8.88],
  ["Ouarzazate", "ورزازات", 30.92, -6.9],
  ["Errachidia", "الرشيدية", 31.93, -4.42],
  ["Zagora", "زاكورة", 30.33, -5.84],
  ["Tiznit", "تزنيت", 29.7, -9.73],
  ["Guelmim", "كلميم", 28.98, -10.06],
  ["Tan-Tan", "طانطان", 28.44, -11.1],
  ["Laâyoune", "العيون", 27.15, -13.2],
  ["Dakhla", "الداخلة", 23.71, -15.94],
];
export const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s-]/g, "")
    .toLowerCase();
const locations = new Map();
for (const [fr, ar, lat, lon] of points) {
  const item = { fr, ar, x: 30 + (17.6 + lon) * 27, y: 15 + (36.5 - lat) * 30 };
  for (const name of [fr, ar]) locations.set(normalize(name), item);
}
export const place = (city) => locations.get(normalize(city));
export const cityName = (city, ar) => place(city)?.[ar ? "ar" : "fr"] ?? city;
export const cityKey = (city) => normalize(place(city)?.fr ?? city);
export function group(list) {
  const cities = new Map();
  for (const p of list) {
    const k = cityKey(p.city);
    if (!cities.has(k))
      cities.set(k, {
        key: k,
        name: p.city,
        point: place(p.city),
        projects: [],
      });
    cities.get(k).projects.push(p);
  }
  return [...cities.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "fr"),
  );
}
export function timeline(list, city, year) {
  return list
    .filter(
      (p) =>
        (!city || cityKey(p.city) === city) &&
        (!year || p.date.startsWith(year)),
    )
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title),
    );
}
