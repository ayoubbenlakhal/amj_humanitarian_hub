import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  MapPin,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useProjects, totals } from "../maroc/store";
import Header from "../components/ui/Header";
import { useLanguage, copy, arabicLabels } from "./Language";
import { group, timeline, cityName, cityKey } from "./places.mjs";
import AtlasMap from "./AtlasMap";
import Gallery from "./Gallery";

function Count({ value, label, ar }) {
  const ref = useRef(null),
    reduced = useReducedMotion();
  const [number, set] = useState(value);
  useEffect(() => {
    if (reduced || !window.IntersectionObserver) {
      set(value);
      return;
    }
    let frame;
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      function run(now) {
        const t = Math.min(1, Math.max(0, (now - start) / 750));
        set(Math.round(value * (1 - (1 - t) ** 3)));
        if (t < 1) frame = requestAnimationFrame(run);
      }
      frame = requestAnimationFrame(run);
    });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, reduced]);
  return (
    <div ref={ref}>
      <b>{number.toLocaleString(ar ? "ar-MA" : "fr-FR")}</b>
      {label}
    </div>
  );
}
export function Explorer({ projects = false }) {
  const { list, error } = useProjects(),
    { ar } = useLanguage();
  const [city, select] = useState(""),
    [year, filter] = useState(""),
    [id, set] = useState(""),
    [demo, examples] = useState(true);
  const source = demo ? list : list.filter((p) => !p.demo);
  const years = [...new Set(source.map((p) => p.date.slice(0, 4)))].sort();
  const period = years.includes(year) ? year : "";
  const cities = group(source.filter((p) => p.date.startsWith(period)));
  const current = cities.find((c) => c.key === city);
  const rows = timeline(source, current?.key, period);
  const total = totals(rows);
  const i = Math.max(
      0,
      rows.findIndex((p) => p.id === id),
    ),
    p = rows[i];
  const active = useRef(null);
  useEffect(() => {
    if (active.current) {
      const el = active.current,
        bar = el.parentElement;
      bar.scrollLeft +=
        el.getBoundingClientRect().left -
        bar.getBoundingClientRect().left -
        (bar.clientWidth - el.offsetWidth) / 2;
    }
  }, [p?.id, ar]);
  function choose(k) {
    select(k);
    set("");
  }
  const change = (d) => set(rows[(i + d + rows.length) % rows.length].id);
  const date = (s) =>
    new Date(s + "T12:00Z").toLocaleDateString(ar ? "ar-MA" : "fr-FR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  return (
    <section className="xpublic xexplore">
      <div className="xheading">
        <div>
          <small>AMJ &nbsp; / &nbsp; {ar ? "المغرب" : "MAROC"}</small>
          <h2>{ar ? "مشاريعنا على الخريطة" : "Nos actions sur la carte"}</h2>
        </div>
        {list.some((p) => p.demo) && (
          <label>
            <input
              type="checkbox"
              checked={demo}
              onChange={(e) => {
                examples(e.target.checked);
                choose("");
                filter("");
              }}
            />
            {ar ? "عرض المشاريع التجريبية" : "Inclure les exemples"}
          </label>
        )}
      </div>
      <div className="xgrid">
        <AtlasMap
          cities={cities}
          current={
            current || cities.find((c) => p && c.key === cityKey(p.city))
          }
          choose={choose}
          ar={ar}
        />
        <div className="xside">
          <div className="xfilters">
            <select
              aria-label={ar ? "المدينة" : "Ville"}
              value={current?.key || ""}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">{ar ? "كل المدن" : "Toutes les villes"}</option>
              {cities.map((c) => (
                <option key={c.key} value={c.key}>
                  {cityName(c.name, ar)} ({c.projects.length})
                </option>
              ))}
            </select>
            <select
              aria-label={ar ? "السنة" : "Année"}
              value={period}
              onChange={(e) => {
                filter(e.target.value);
                choose("");
              }}
            >
              <option value="">
                {ar ? "كل السنوات" : "Toutes les années"}
              </option>
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
            <button
              aria-label={ar ? "إعادة الضبط" : "Réinitialiser"}
              onClick={() => {
                filter("");
                choose("");
                examples(true);
              }}
            >
              <RotateCcw size={17} />
            </button>
          </div>
          {current && !current.point && (
            <p>
              {ar
                ? "هذه المدينة غير محددة على الخريطة."
                : "Cette ville n’est pas encore localisée sur la carte."}
            </p>
          )}
          <div className="xstats">
            <Count
              ar={ar}
              value={rows.length}
              label={ar ? "المشاريع" : "Projets"}
            />
            <Count
              ar={ar}
              value={total.people}
              label={ar ? "المستفيدون" : "Bénéficiaires"}
            />
            <Count
              ar={ar}
              value={total.hours}
              label={ar ? "ساعات التطوع" : "Heures de bénévolat"}
            />
          </div>
          {p ? (
            <>
              <div className="xbetween">
                <h3>{ar ? "مسار المشاريع" : "Chronologie"}</h3>
                <div className="xcontrols">
                  <button
                    disabled={rows.length < 2}
                    aria-label={ar ? "السابق" : "Précédent"}
                    onClick={() => change(-1)}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <bdi dir="ltr">
                    {i + 1} / {rows.length}
                  </bdi>
                  <button
                    disabled={rows.length < 2}
                    aria-label={ar ? "التالي" : "Suivant"}
                    onClick={() => change(1)}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
              <div className="xtrack">
                {rows.map((item) => (
                  <button
                    key={item.id}
                    ref={p === item ? active : null}
                    aria-pressed={p === item}
                    onClick={() => set(item.id)}
                  >
                    <time dateTime={item.date}>{date(item.date)}</time>
                    <span>{cityName(item.city, ar)}</span>
                  </button>
                ))}
              </div>
              <article aria-live="polite">
                <div key={p.id}>
                  <small>
                    <MapPin size={14} />
                    {cityName(p.city, ar)} ·{" "}
                    {ar ? arabicLabels[p.status] : p.status}
                    {p.demo && (ar ? " · مثال" : " · Exemple")}
                  </small>
                  <h3 dir="auto">{copy(p, ar)[0]}</h3>
                  <p dir="auto">{copy(p, ar)[1]}</p>
                  <Link
                    to={
                      projects
                        ? "/contact-connect?type=volunteer&subject=" +
                          encodeURIComponent(p.title)
                        : "/projects-gallery?project=" + p.id
                    }
                  >
                    {projects
                      ? "أريد المشاركة"
                      : ar
                        ? "تفاصيل المشروع"
                        : "Voir le projet"}{" "}
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              </article>
            </>
          ) : (
            <p role="status">
              {error
                ? ar
                  ? "تعذرت قراءة المشاريع."
                  : error
                : ar
                  ? "لا توجد مشاريع لعرضها."
                  : "Aucun projet à afficher."}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
export default function Explore() {
  return (
    <>
      <Header />
      <main className="xpage">
        <Explorer />
        <Gallery />
      </main>
    </>
  );
}
