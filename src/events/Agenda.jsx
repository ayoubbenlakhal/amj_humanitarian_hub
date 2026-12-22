import React, { useState, useRef, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Download,
  X,
  CalendarDays,
  MapPin,
} from "lucide-react";
import Header from "../components/ui/Header";
import {
  eventsKey,
  readEvents,
  localNow,
  sortEvents,
  monthDays,
  label,
  register,
  valid,
  csv,
} from "./model.mjs";
import { reference } from "../cards/render.mjs";
import { loadImage } from "../cards/images";
import "./events.css";

function Editor({ item, close, save }) {
  const ref = useRef(null);
  const [error, set] = useState("");
  useEffect(() => {
    ref.current.showModal();
  }, []);
  function submit(e) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    for (const k of ["title", "city", "place"]) values[k] = values[k].trim();
    if (!values.title || !values.city || !values.place) {
      set("Complétez le nom, la ville et le lieu.");
      return;
    }
    if (
      item.guests.length &&
      item.when !== values.when &&
      !confirm(
        "Changer la date et réinitialiser les présences ? Les inscriptions seront conservées.",
      )
    )
      return;
    try {
      save({
        ...item,
        ...values,
        limit: Number(values.limit),
        guests:
          item.when === values.when
            ? item.guests
            : item.guests.map((g) => ({ ...g, present: false })),
      });
      close();
    } catch (err) {
      set(err.message);
    }
  }
  return (
    <dialog ref={ref} onCancel={close} aria-label="Événement">
      <form onSubmit={submit}>
        <div className="ma-row">
          <h2>{item.title ? "Modifier l’événement" : "Nouvel événement"}</h2>
          <button type="button" aria-label="Fermer" onClick={close}>
            <X />
          </button>
        </div>
        <label>
          Nom de l’événement
          <input
            required
            name="title"
            maxLength={95}
            defaultValue={item.title}
          />
        </label>
        <div className="ma-form">
          <label>
            Ville au Maroc
            <input
              name="city"
              required
              maxLength={50}
              defaultValue={item.city}
            />
          </label>
          <label>
            Lieu
            <input
              name="place"
              required
              maxLength={100}
              defaultValue={item.place}
            />
          </label>
          <label>
            Date et heure au Maroc
            <input
              type="datetime-local"
              name="when"
              required
              defaultValue={item.when}
              min="1900-01-01T00:00"
              max="9999-12-31T23:59"
            />
          </label>
          <label>
            Nombre de places
            <input
              type="number"
              name="limit"
              required
              min={Math.max(item.guests.length, 1)}
              max="100000"
              defaultValue={item.limit}
            />
          </label>
        </div>
        <label>
          Notes
          <textarea name="notes" maxLength={1200} defaultValue={item.notes} />
        </label>
        <p role="alert">{error}</p>
        <button className="ma-primary">Enregistrer</button>
      </form>
    </dialog>
  );
}
function Roster({ event, save }) {
  const [code, set] = useState(""),
    [notice, say] = useState(""),
    [busy, wait] = useState(false);
  let cards = [];
  try {
    cards = JSON.parse(localStorage.getItem("amj.cards.v1") || "[]");
    if (!Array.isArray(cards)) cards = [];
  } catch {
    cards = [];
  }
  const byId = (id) => cards.find((c) => c?.id === id);
  const count = event.guests.filter((g) => g.present).length;
  function change(value, msg) {
    try {
      save(value);
      say(msg);
    } catch (err) {
      say(err.message);
    }
  }
  function add(value) {
    try {
      const card = byId(reference(value));
      save(register(event, card));
      set("");
      say(card.name + " · inscription enregistrée.");
    } catch (err) {
      say(err.message);
    }
  }
  async function scan(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    wait(true);
    try {
      const ref = reference(await loadImage(file, false));
      set(ref);
      say("Référence lue. Vérifiez le nom avant de continuer.");
    } catch (err) {
      say(err.message);
      set("");
    } finally {
      wait(false);
    }
  }
  function attendance(g) {
    if (!g.present && event.when.slice(0, 10) > localNow().slice(0, 10)) {
      say("Le pointage ouvre le jour de l’événement.");
      return;
    }
    if (!g.present && !valid(byId(g.id), event)) {
      say("Carte indisponible pour cet événement.");
      return;
    }
    change(
      {
        ...event,
        guests: event.guests.map((v) =>
          v.id === g.id ? { ...v, present: !g.present } : v,
        ),
      },
      g.present ? "Présence annulée." : "Présence enregistrée.",
    );
  }
  function exportList() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([csv(event)], { type: "text/csv;charset=utf-8" }),
    );
    a.download = "AMJ-" + event.when.slice(0, 10) + "-presences.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const found = byId(reference(code));
  const enrolled = event.guests.find((g) => g.id === found?.id);
  return (
    <div className="roster">
      <div className="ma-row">
        <h2>Inscriptions et présences</h2>
        <button onClick={exportList}>
          <Download size={16} />
          CSV
        </button>
      </div>
      <p>
        {event.guests.length} / {event.limit} places réservées · {count}{" "}
        présence(s)
      </p>
      <progress value={event.guests.length} max={event.limit} />
      {cards.length === 0 ? (
        <Link className="ma-primary" to="/cartes">
          Créer une carte de membre
        </Link>
      ) : (
        <>
          <div className="ma-tools">
            <select
              aria-label="Choisir un membre"
              value={found?.id || ""}
              onChange={(e) => {
                set(e.target.value);
                say("");
              }}
            >
              <option value="">Choisir un membre</option>
              {cards.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.id.slice(-5)}
                </option>
              ))}
            </select>
            <input
              aria-label="Numéro de carte"
              placeholder="AMJ-…"
              value={code}
              onChange={(e) => {
                set(e.target.value);
                say("");
              }}
            />
            <label>
              Lire un QR
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={busy}
                onChange={scan}
              />
            </label>
          </div>
          <div className="ma-buttons">
            <b>{found?.name}</b>
            {enrolled ? (
              <button
                disabled={busy || enrolled.present}
                onClick={() => attendance(enrolled)}
              >
                {enrolled.present
                  ? "Présence déjà enregistrée"
                  : "Marquer présent"}
              </button>
            ) : (
              <button
                className="ma-primary"
                disabled={busy || !code.trim()}
                onClick={() => add(code)}
              >
                Inscrire
              </button>
            )}
          </div>
        </>
      )}
      <p role="status">{busy ? "Lecture…" : notice}</p>
      {event.guests.map((g) => (
        <div key={g.id} className="ma-row guest">
          <div>
            <b>{g.name}</b>
            <p>
              {g.id}
              {!valid(byId(g.id), event) && " · Carte indisponible"}
            </p>
          </div>
          <div className="ma-buttons">
            <button aria-pressed={g.present} onClick={() => attendance(g)}>
              {g.present ? "Présent ✓" : "Marquer présent"}
            </button>
            <button
              onClick={() => {
                if (confirm("Retirer cette inscription et sa présence ?"))
                  change(
                    {
                      ...event,
                      guests: event.guests.filter((v) => v.id !== g.id),
                    },
                    "Inscription retirée.",
                  );
              }}
            >
              Retirer
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
export default function Agenda() {
  const [events, update] = useState(readEvents),
    [params, setParams] = useSearchParams();
  const list = sortEvents(events || []);
  const selected =
    list.find((v) => v.id === params.get("id")) ||
    list.find((v) => v.when >= localNow()) ||
    list.at(-1);
  const [month, show] = useState(() =>
    (selected?.when || localNow()).slice(0, 7),
  );
  const [day, pick] = useState(""),
    [editing, edit] = useState(null),
    [message, say] = useState("");
  const monthList = list.filter((v) => v.when.startsWith(day || month));
  const active = monthList.find((v) => v.id === selected?.id) || monthList[0];
  function navigate(step) {
    const d = new Date(month + "-01T12:00:00Z");
    d.setUTCMonth(d.getUTCMonth() + step);
    if (d.getUTCFullYear() < 1900 || d.getUTCFullYear() > 9999) return;
    show(d.toISOString().slice(0, 7));
    pick("");
  }
  function write(next) {
    if (JSON.stringify(readEvents()) !== JSON.stringify(events))
      throw Error("Agenda modifié dans un autre onglet. Rechargez la page.");
    try {
      localStorage.setItem(eventsKey, JSON.stringify(next));
    } catch {
      throw Error("Stockage indisponible ou plein.");
    }
    update(next);
    say("");
  }
  function save(event) {
    write([...events.filter((v) => v.id !== event.id), event]);
    show(event.when.slice(0, 7));
    if (day) pick(event.when.slice(0, 10));
    setParams({ id: event.id }, { replace: true });
  }
  function create() {
    const base =
      day ||
      (month === localNow().slice(0, 7)
        ? localNow().slice(0, 10)
        : month + "-01");
    edit({
      id: Date.now().toString(36),
      when: base + "T10:00",
      guests: [],
      limit: 25,
    });
  }
  return (
    <>
      <Header />
      <main className="ma agenda">
        <div className="ma-wrap">
          <small>AMJ MAROC / VIE ASSOCIATIVE</small>
          <div className="ma-row">
            <h1>Agenda</h1>
            <button className="ma-primary" disabled={!events} onClick={create}>
              <Plus size={18} />
              Nouvel événement
            </button>
          </div>
          <p>
            Heure du Maroc · Données enregistrées dans ce navigateur uniquement.
          </p>
          <p role="alert">
            {events
              ? message
              : "Agenda inaccessible. Vérifiez le stockage du navigateur."}
          </p>
          <div className="schedule">
            <aside>
              <section className="ma-panel">
                <div className="ma-row">
                  <button
                    aria-label="Mois précédent"
                    onClick={() => navigate(-1)}
                  >
                    <ChevronLeft />
                  </button>
                  <b>
                    {new Date(month + "-01T12:00:00Z").toLocaleDateString(
                      "fr-FR",
                      { month: "long", year: "numeric", timeZone: "UTC" },
                    )}
                  </b>
                  <button aria-label="Mois suivant" onClick={() => navigate(1)}>
                    <ChevronRight />
                  </button>
                </div>
                <div className="month-grid">
                  {["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"].map((v) => (
                    <small key={v}>{v}</small>
                  ))}
                  {monthDays(month).map((date, i) =>
                    date ? (
                      <button
                        key={date}
                        aria-label={date}
                        aria-pressed={day === date}
                        data-event={list.some((v) => v.when.startsWith(date))}
                        onClick={() => pick(date === day ? "" : date)}
                      >
                        {Number(date.slice(8))}
                      </button>
                    ) : (
                      <span key={i} />
                    ),
                  )}
                </div>
                <div className="ma-buttons">
                  <button
                    onClick={() => {
                      show(localNow().slice(0, 7));
                      pick(localNow().slice(0, 10));
                    }}
                  >
                    Aujourd’hui
                  </button>
                  <button onClick={() => pick("")}>Tout le mois</button>
                </div>
              </section>
              {!!list.length && (
                <select
                  value={active?.id || ""}
                  aria-label="Tous les événements"
                  onChange={(e) => {
                    const v = list.find((x) => x.id === e.target.value);
                    if (v) {
                      show(v.when.slice(0, 7));
                      pick("");
                      setParams({ id: v.id }, { replace: true });
                    }
                  }}
                >
                  <option value="">Tous les événements</option>
                  {list.map((v) => (
                    <option value={v.id} key={v.id}>
                      {label(v.when)} · {v.title}
                    </option>
                  ))}
                </select>
              )}
              {monthList.map((v) => (
                <button
                  className="session"
                  key={v.id}
                  aria-pressed={active?.id === v.id}
                  onClick={() => setParams({ id: v.id }, { replace: true })}
                >
                  {label(v.when)}
                  <b>{v.title}</b>
                </button>
              ))}
            </aside>
            <section className="ma-panel agenda-details">
              {active ? (
                <>
                  <small>{label(active.when)}</small>
                  <h2>{active.title}</h2>
                  <p>
                    <MapPin size={17} /> {active.place} · {active.city}
                  </p>
                  <p>{active.notes}</p>
                  <div className="ma-buttons">
                    <button onClick={() => edit(active)}>Modifier</button>
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            "Supprimer cet événement et sa liste de présence ?",
                          )
                        )
                          try {
                            write(events.filter((v) => v.id !== active.id));
                            setParams({}, { replace: true });
                          } catch (err) {
                            say(err.message);
                          }
                      }}
                    >
                      Supprimer
                    </button>
                  </div>
                  <Roster key={active.id} event={active} save={save} />
                </>
              ) : (
                <div className="ma-empty">
                  <CalendarDays size={42} />
                  <h2>Aucun événement {day ? "ce jour" : "ce mois"}</h2>
                  <p>
                    Planifiez une rencontre, puis inscrivez les bénévoles avec
                    leurs cartes AMJ.
                  </p>
                  <button
                    className="ma-primary"
                    disabled={!events}
                    onClick={create}
                  >
                    Planifier un événement
                  </button>
                </div>
              )}
            </section>
          </div>
          {editing && (
            <Editor item={editing} close={() => edit(null)} save={save} />
          )}
        </div>
      </main>
    </>
  );
}
