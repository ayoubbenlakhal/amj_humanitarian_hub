import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Wallet,
  FolderKanban,
  IdCard,
  CalendarDays,
  ChevronRight,
  ArrowRight,
  MapPin,
} from "lucide-react";
import Header from "../components/ui/Header";
import { useProjects, fmt, unique, totals } from "../maroc/store";
import { format, kinds, signed, dateFR } from "../treasury/ledger.mjs";
import { label } from "../events/model.mjs";
import { months, snapshot } from "./model.mjs";
function Title({ children, url }) {
  return (
    <div className="six-title">
      <h2>{children}</h2>
      <Link to={url}>
        Voir tout <ArrowRight size={15} />
      </Link>
    </div>
  );
}
function Chart({ projects, data }) {
  const [mode, set] = useState("impact"),
    [pick, choose] = useState("");
  const finance = mode !== "impact";
  const bars = finance
    ? months(data.ledger, data.today, Number(mode)).map((m) => ({
        key: m.key,
        name: m.label,
        values: [m.income, m.expense],
      }))
    : unique(projects, "city")
        .map((city) => ({
          key: city,
          name: city,
          values: [totals(projects.filter((p) => p.city === city)).people],
        }))
        .sort((a, b) => b.values[0] - a.values[0])
        .slice(0, 8);
  const maximum = Math.max(1, ...bars.flatMap((b) => b.values));
  const selected =
    bars.find((b) => b.key === pick) || (finance ? bars.at(-1) : bars[0]);
  const text = (b) =>
    finance
      ? b.key +
        " · Recettes " +
        format(b.values[0]) +
        " · Dépenses " +
        format(b.values[1])
      : b.name + " · " + fmt(b.values[0]) + " bénéficiaires";
  return (
    <section className="six-box">
      <div className="six-title">
        <h2>{finance ? "Recettes et dépenses" : "Impact par ville"}</h2>
        <select
          aria-label="Indicateur"
          value={mode}
          onChange={(e) => {
            set(e.target.value);
            choose("");
          }}
        >
          <option value="impact">Bénéficiaires</option>
          <option value="3">Trésorerie · 3 mois</option>
          <option value="6">Trésorerie · 6 mois</option>
          <option value="12">Trésorerie · 12 mois</option>
        </select>
      </div>
      {!bars.length || !bars.some((b) => b.values.some(Boolean)) ? (
        <div className="six-empty">
          Aucune donnée pour cette période.
          <Link to={finance ? "/tresorerie" : "/impact-dashboard"}>
            Saisir des données →
          </Link>
        </div>
      ) : (
        <>
          <p className="six-caption" aria-live="polite">
            {text(selected)}
          </p>
          <div className="six-scroll">
            <div
              className="six-bars"
              style={{ minWidth: bars.length * (finance ? 50 : 85) }}
            >
              {bars.map((b) => (
                <button
                  key={mode + b.key}
                  aria-label={text(b)}
                  aria-pressed={selected === b}
                  onFocus={() => choose(b.key)}
                  onMouseEnter={() => choose(b.key)}
                  onClick={() => choose(b.key)}
                >
                  <span>
                    {b.values.map((v, i) => (
                      <i
                        key={i}
                        style={{
                          height:
                            (v ? Math.max(2, (100 * v) / maximum) : 0) + "%",
                        }}
                      />
                    ))}
                  </span>
                  <em>{b.name}</em>
                </button>
              ))}
            </div>
          </div>
          <div className="six-legend">
            {finance ? (
              <>
                <span>Recettes</span>
                <span>Dépenses</span>
              </>
            ) : (
              <span>Les 8 premières villes au maximum</span>
            )}
          </div>
        </>
      )}
    </section>
  );
}
export default function Overview() {
  const { list, error } = useProjects();
  const [data, refresh] = useState(snapshot);
  const [demo, toggle] = useState(true);
  useEffect(() => {
    const load = () => refresh(snapshot());
    const timer = setInterval(load, 60000);
    window.addEventListener("storage", load);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", load);
    };
  }, []);
  const projects = list.filter((p) => demo || !p.demo);
  const metrics = [
    [Wallet, "Solde disponible", format(data.totals.balance), "/tresorerie"],
    [
      FolderKanban,
      "Projets en cours",
      projects.filter((p) => p.status === "En cours").length,
      "/impact-dashboard",
    ],
    [IdCard, "Cartes actives", data.active.length, "/cartes"],
    [CalendarDays, "Événements à venir", data.upcoming.length, "/agenda"],
  ];
  const activities = [
    ...data.ledger
      .filter((r) => !r.voidReason)
      .map((r) => ({
        id: "l" + r.id,
        date: r.date,
        title: r.label,
        tag: kinds[r.kind],
        value: format(signed(r)),
        url: "/tresorerie",
      })),
    ...projects
      .filter((p) => p.date <= data.today)
      .map((p) => ({
        id: "p" + p.id,
        date: p.date,
        title: p.title,
        tag: p.demo ? "Projet · Exemple" : "Projet",
        value: p.city,
        url: "/impact-dashboard",
      })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  return (
    <>
      <Header />
      <main className="dashboard-six">
        <div className="six-wrap">
          <div className="six-head">
            <div>
              <small>ASSOCIATION AMBITION JEUNES</small>
              <h1>Tableau de bord</h1>
              <p>
                {new Date(data.today + "T12:00Z").toLocaleDateString("fr-FR", {
                  dateStyle: "full",
                  timeZone: "UTC",
                })}{" "}
                · Maroc
              </p>
            </div>
            {list.some((p) => p.demo) && (
              <label>
                <input
                  type="checkbox"
                  checked={demo}
                  onChange={(e) => toggle(e.target.checked)}
                />{" "}
                Inclure les projets d’exemple
              </label>
            )}
          </div>
          {(error || data.issues.length > 0) && (
            <p role="alert">
              {[error, ...data.issues].filter(Boolean).join(" · ")}. Les totaux
              concernés sont indisponibles.
            </p>
          )}
          <div className="six-stats">
            {metrics.map(([Icon, name, value, path], i) => (
              <Link to={path} key={name}>
                <div>
                  <Icon size={19} />
                  <ArrowUpRight size={17} />
                </div>
                <b>
                  {[
                    data.issues.includes("Journal inaccessible"),
                    error,
                    data.issues.includes("Cartes inaccessibles"),
                    data.issues.includes("Agenda inaccessible"),
                  ][i]
                    ? "—"
                    : value}
                </b>
                {name}
              </Link>
            ))}
          </div>
          <div className="six-columns">
            <Chart data={data} projects={projects} />
            <section className="six-box">
              <Title url="/agenda">Agenda</Title>
              {data.upcoming.length ? (
                data.upcoming.slice(0, 3).map((e) => (
                  <Link
                    className="six-item"
                    key={e.id}
                    to={"/agenda?id=" + encodeURIComponent(e.id)}
                  >
                    <time>
                      {e.when.slice(8, 10)}
                      <small>{label(e.when).split(" ")[1]}</small>
                    </time>
                    <div>
                      <b>{e.title}</b>
                      <p>
                        <MapPin size={13} /> {e.city} · {e.when.slice(11)}
                      </p>
                    </div>
                    <ChevronRight size={16} />
                  </Link>
                ))
              ) : (
                <div className="six-empty">
                  <CalendarDays size={34} />
                  Aucun événement à venir
                  <Link to="/agenda">Planifier une rencontre →</Link>
                </div>
              )}
            </section>
          </div>
          <div className="six-columns">
            <section className="six-box">
              <div className="six-title">
                <h2>Activité récente</h2>
              </div>
              {activities.map((a) => (
                <Link key={a.id} className="six-item" to={a.url}>
                  <div>
                    <b>{a.title}</b>
                    <p>
                      {a.tag} · {dateFR(a.date)}
                    </p>
                  </div>
                  <strong>{a.value}</strong>
                </Link>
              ))}
              {!activities.length && (
                <p>Aucune opération ni date de début de projet à afficher.</p>
              )}
            </section>
            <section className="six-box">
              <div className="six-title">
                <h2>Accès rapide</h2>
              </div>
              {metrics.map(([Icon, , , url], i) => (
                <Link key={url} className="six-item" to={url}>
                  <Icon size={18} />
                  <div>
                    <b>
                      {
                        [
                          "Journal de caisse",
                          "Gestion des projets",
                          "Cartes de membre",
                          "Liste des présences",
                        ][i]
                      }
                    </b>
                  </div>
                  <ChevronRight size={16} />
                </Link>
              ))}
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
