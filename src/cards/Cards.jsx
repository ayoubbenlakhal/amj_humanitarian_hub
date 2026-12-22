import {image,loadImage} from './images';
import React, { useEffect, useState, useRef } from "react";
import Header from "../components/ui/Header";
import {
  Download,
  Plus,
  ScanLine,
  IdCard,
  Image as Picture,
  Trash2,
  PenLine,
  Check,
  Printer,
} from "lucide-react";
import { today, status, palette, reference, render } from "./render.mjs";
import "./cards.css";

const key = "amj.cards.v1";
const roles = [
  "Membre",
  "Bénévole",
  "Coordinateur",
  "Coordinatrice",
  "Président",
  "Présidente",
  "Secrétaire",
  "Trésorier",
  "Trésorière",
];
function fresh() {
  const end = new Date(today());
  end.setUTCFullYear(end.getUTCFullYear() + 1);
  end.setUTCDate(end.getUTCDate() - 1);
  const id =
    "AMJ-" +
    Array.from(crypto.getRandomValues(new Uint8Array(6)), (v) =>
      v.toString(16).padStart(2, "0"),
    )
      .join("")
      .toUpperCase();
  return {
    id,
    name: "",
    city: "",
    role: roles[0],
    start: today(),
    end: end.toISOString().slice(0, 10),
    theme: "AMJ",
    photo: "",
    disabled: false,
  };
}
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    if (
      !Array.isArray(data) ||
      !data.every(
        (v) =>
          v &&
          typeof v.name === "string" &&
          typeof v.city === "string" &&
          typeof v.id === "string" &&
          typeof v.role === "string" &&
          Object.hasOwn(palette, v.theme) &&
          (!v.photo || v.photo.startsWith("data:image/jpeg;base64,")) &&
          [v.start, v.end].every(
            (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s),
          ),
      )
    )
      throw Error();
    return data;
  } catch {
    return null;
  }
}
export default function Cards() {
  const [list, setList] = useState(read);
  const [card, setCard] = useState(() => list?.[0] || fresh());
  const [editing, edit] = useState(!list?.length);
  const [q, search] = useState(""),
    [filter, setFilter] = useState("");
  const [check, setCheck] = useState(""),
    [result, setResult] = useState("");
  const [notice, say] = useState(""),
    [busy, wait] = useState(false),
    [ready, setReady] = useState(false);
  const canvas = useRef(null);
  const saved = list?.find((v) => v.id === card.id);
  const found = list?.find((v) => v.id === result);
  const dirty =
    editing &&
    JSON.stringify(card) !== JSON.stringify(saved) &&
    (saved || card.name || card.city || card.photo);
  useEffect(() => {
    let disposed = false;
    setReady(false);
    Promise.all([
      document.fonts.load('700 48px "Manrope Variable"').catch(() => {}),
      card.photo ? image(card.photo) : null,
      image("/amj.webp"),
    ])
      .then(([, pic, logo]) => {
        if (!disposed) {
          render(canvas.current.getContext("2d"), card, pic, editing, logo);
          setReady(true);
        }
      })
      .catch(() => {
        if (!disposed) say("Aperçu indisponible. Essayez de retirer la photo.");
      });
    return () => {
      disposed = true;
    };
  }, [card, editing]);
  if (!list)
    return (
      <>
        <Header />
        <main className="ma">
          <div className="ma-wrap">
            Registre local inaccessible. Vérifiez le stockage du navigateur.
          </div>
        </main>
      </>
    );
  const choose = (v, e = false) => {
    if (dirty && !window.confirm("Abandonner les modifications en cours ?"))
      return;
    setCard(v);
    edit(e);
    say("");
    window.scrollTo(0, 0);
  };
  function persist(next, current, msg) {
    try {
      if (JSON.stringify(read()) !== JSON.stringify(list)) {
        say("Le registre a changé. Actualisez la page avant de continuer.");
        return;
      }
      localStorage.setItem(key, JSON.stringify(next));
      setList(next);
      setCard(current || fresh());
      edit(!current);
      say(msg);
      search("");
      setFilter("");
      setResult("");
    } catch {
      say(
        "Échec de sauvegarde. Vérifiez l’espace de stockage ou retirez la photo.",
      );
    }
  }
  function save(e) {
    e.preventDefault();
    const next = { ...card, name: card.name.trim(), city: card.city.trim() };
    if (!next.name || !next.city || next.end < next.start) {
      say("Vérifiez le nom, la ville et les dates.");
      return;
    }
    persist(
      saved ? list.map((v) => (v.id === next.id ? next : v)) : [next, ...list],
      next,
      "Carte enregistrée dans ce navigateur.",
    );
  }
  function change(field, value) {
    setCard((prev) => ({ ...prev, [field]: value }));
  }
  async function run(task) {
    wait(true);
    say("");
    try {
      await task();
    } catch (e) {
      say(e.message || "Opération impossible.");
    } finally {
      wait(false);
    }
  }
  function file(e, avatar) {
    const input = e.target.files?.[0];
    e.target.value = "";
    if (!input) return;
    if (!avatar) {
      setCheck("");
      setResult("");
    }
    run(async () => {
      const value = await loadImage(input, avatar);
      if (avatar) change("photo", value);
      else {
        setCheck(reference(value));
        setResult(reference(value));
      }
    });
  }
  async function pdf() {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({
      unit: "mm",
      format: [85.6, 53.98],
      orientation: "landscape",
    });
    doc.addImage(
      canvas.current.toDataURL("image/png"),
      "PNG",
      0,
      0,
      85.6,
      53.98,
    );
    doc.save(card.id + ".pdf");
  }
  const filtered = list.filter(
    (v) =>
      (!filter || filter === status(v)) &&
      [v.name, v.city, v.id]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <Header />
      <main className="ma card-studio">
        <div className="ma-wrap">
          <div className="ma-row">
            <div>
              <small>AMJ MAROC &nbsp; / &nbsp; ADHÉSIONS</small>
              <h1>Cartes de membre</h1>
            </div>
            <button
              className="ma-primary"
              disabled={busy}
              onClick={() => choose(fresh(), true)}
            >
              <Plus size={18} />
              Nouvelle carte
            </button>
          </div>
          <p>
            Registre local indépendant. Les cartes et les photos restent dans ce
            navigateur. Effacer ses données supprimera le registre.
          </p>
          <div className="studio-grid">
            <section className="ma-panel">
              <div className="ma-row">
                <h2>{editing ? "Personnalisation" : "Fiche du membre"}</h2>
                <small>{editing ? "BROUILLON" : status(card)}</small>
              </div>
              {editing ? (
                <form onSubmit={save}>
                  <fieldset disabled={busy}>
                    <div className="studio-fields">
                      {[
                        ["name", "Nom complet", "text"],
                        ["city", "Ville", "text"],
                        ["role", "Fonction"],
                        ["theme", "Couleur"],
                        ["start", "Début de validité", "date"],
                        ["end", "Fin de validité", "date"],
                      ].map(([k, label, type]) => (
                        <label key={k}>
                          {label}
                          {type ? (
                            <input
                              required
                              type={type}
                              value={card[k]}
                              maxLength={k === "name" ? 42 : 28}
                              min={k === "end" ? card.start : undefined}
                              onChange={(e) => change(k, e.target.value)}
                            />
                          ) : (
                            <select
                              value={card[k]}
                              onChange={(e) => change(k, e.target.value)}
                            >
                              {(k === "role"
                                ? roles
                                : Object.keys(palette)
                              ).map((v) => (
                                <option key={v}>{v}</option>
                              ))}
                            </select>
                          )}
                        </label>
                      ))}
                    </div>
                    <div className="studio-photo">
                      <label>
                        Photo facultative
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => file(e, true)}
                        />
                      </label>
                      {card.photo && (
                        <button
                          type="button"
                          onClick={() => change("photo", "")}
                        >
                          Retirer
                        </button>
                      )}
                    </div>
                    <div className="ma-buttons">
                      <button className="ma-primary">
                        <Check size={17} />
                        Enregistrer
                      </button>
                      {(saved || list.length > 0) && (
                        <button
                          type="button"
                          onClick={() => choose(saved || list[0])}
                        >
                          Annuler
                        </button>
                      )}
                    </div>
                  </fieldset>
                </form>
              ) : (
                <>
                  <h3>{card.name}</h3>
                  <p>
                    {card.role} · {card.city}
                  </p>
                  <p>{card.id}</p>
                  <div className="ma-buttons">
                    <button disabled={busy} onClick={() => edit(true)}>
                      <PenLine size={16} />
                      Modifier
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => {
                        const updated = { ...card, disabled: !card.disabled };
                        persist(
                          list.map((v) => (v.id === card.id ? updated : v)),
                          updated,
                          "Statut mis à jour.",
                        );
                      }}
                    >
                      {card.disabled ? "Réactiver" : "Suspendre"}
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => {
                        if (
                          confirm(
                            "Supprimer définitivement la carte de " +
                              card.name +
                              " ?",
                          )
                        ) {
                          const next = list.filter((v) => v.id !== card.id);
                          persist(next, next[0], "Carte supprimée.");
                        }
                      }}
                    >
                      <Trash2 size={16} />
                      Supprimer
                    </button>
                  </div>
                </>
              )}
              <p role="status">{busy ? "Traitement…" : notice}</p>
            </section>
            <section className="ma-panel studio-proof">
              <canvas
                ref={canvas}
                width="1360"
                height="856"
                aria-label={
                  "Carte " +
                  card.id +
                  " " +
                  card.name +
                  " " +
                  card.role +
                  " " +
                  card.city
                }
              />
              {editing ? (
                <p>Enregistrez la carte pour la télécharger.</p>
              ) : (
                <div className="ma-buttons">
                  <button
                    disabled={!ready || busy}
                    className="ma-primary"
                    onClick={() => run(pdf)}
                  >
                    <Download size={16} />
                    PDF
                  </button>
                  <button
                    disabled={!ready || busy}
                    onClick={() => {
                      const a = document.createElement("a");
                      a.href = canvas.current.toDataURL();
                      a.download = card.id + ".png";
                      a.click();
                    }}
                  >
                    <Picture size={16} />
                    PNG
                  </button>
                  <button
                    disabled={!ready || busy}
                    onClick={() => window.print()}
                  >
                    <Printer size={16} />
                    Imprimer
                  </button>
                </div>
              )}
            </section>
          </div>
          <section className="ma-panel">
            <h2>
              <ScanLine size={22} /> Contrôler une référence
            </h2>
            <p>
              Le QR contient uniquement le numéro de carte. Il permet de
              retrouver un dossier local, sans authentifier son porteur.
            </p>
            <form
              className="ma-tools"
              onSubmit={(e) => {
                e.preventDefault();
                setResult(reference(check));
              }}
            >
              <input
                value={check}
                required
                aria-label="Référence"
                placeholder="AMJ-…"
                onChange={(e) => {
                  setCheck(e.target.value);
                  setResult("");
                }}
              />
              <button disabled={busy}>Rechercher</button>
              <label>
                Lire une image QR
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={busy}
                  onChange={(e) => file(e, false)}
                />
              </label>
            </form>
            <div role="status">
              {result &&
                (found ? (
                  <button onClick={() => choose(found)} disabled={busy}>
                    {found.name} · {status(found)} · Ouvrir
                  </button>
                ) : (
                  "Référence absente de ce registre."
                ))}
            </div>
          </section>
          <section className="ma-panel">
            <div className="ma-row">
              <h2>
                <IdCard /> Registre local ({list.length})
              </h2>
              <input
                type="search"
                placeholder="Nom, ville ou numéro"
                aria-label="Filtrer les membres"
                value={q}
                onChange={(e) => search(e.target.value)}
              />
              <select
                aria-label="Statut"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">Tous les statuts</option>
                {["Active", "Suspendue", "À venir", "Expirée"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            {!filtered.length && <p>Aucune carte pour cette sélection.</p>}
            {filtered.map((v) => (
              <button
                key={v.id}
                disabled={busy}
                className="studio-line"
                onClick={() => choose(v)}
              >
                <b>{v.name}</b>
                <span>{v.city}</span>
                <span>{v.id}</span>
                <span>{status(v)}</span>
              </button>
            ))}
          </section>
        </div>
      </main>
    </>
  );
}
