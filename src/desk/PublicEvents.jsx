import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import { localNow, readEvents, sortEvents, label } from "../events/model.mjs";
import Header from "../components/ui/Header";
export default function PublicEvents() {
  const [params] = useSearchParams();
  const events = readEvents();
  const list = sortEvents(events || []);
  const [past, set] = useState(() =>
    list.some((e) => e.id === params.get("id") && e.when < localNow()),
  );
  const [city, filter] = useState("");
  const rows = list.filter(
    (e) => e.when < localNow() === past && (!city || e.city === city),
  );
  const selected = rows.find((e) => e.id === params.get("id"));
  const show = selected
    ? [selected, ...rows.filter((e) => e !== selected)]
    : rows;
  return (
    <>
      <Header />
      <main className="ma public-six">
        <div className="ma-wrap">
          <small>AMJ MAROC</small>
          <h1>Nos événements</h1>
          <p>Horaires du Maroc · Agenda disponible sur cet appareil</p>
          <div className="ma-buttons">
            <button aria-pressed={!past} onClick={() => set(false)}>
              À venir
            </button>
            <button aria-pressed={past} onClick={() => set(true)}>
              Passés
            </button>
            <select
              aria-label="Ville"
              value={city}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">Toutes les villes</option>
              {[...new Set(list.map((e) => e.city))].sort().map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          {!events ? (
            <p>Agenda indisponible.</p>
          ) : !show.length ? (
            <section className="ma-panel">
              <h2>Aucun événement pour cette sélection</h2>
              <Link to="/projects-gallery">Découvrir les projets →</Link>
            </section>
          ) : (
            show.map((e) => (
              <article className="ma-panel" key={e.id}>
                <small>{label(e.when)}</small>
                <h2>{e.title}</h2>
                <div className="ma-row">
                  <span>
                    <MapPin size={17} className="inline" /> {e.place} · {e.city}
                  </span>
                  {!past &&
                    (e.guests.length >= e.limit ? (
                      <b>Complet</b>
                    ) : (
                      <Link
                        className="ma-primary"
                        to={
                          "/contact-connect?type=volunteer&subject=" +
                          encodeURIComponent(e.title)
                        }
                      >
                        Proposer mon aide <ArrowUpRight size={16} />
                      </Link>
                    ))}
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </>
  );
}
