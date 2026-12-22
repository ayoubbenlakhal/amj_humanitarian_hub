import {useLocation} from "react-router-dom";
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Users,
  Download,
  Plus,
  X,
  FileText,
  Check,
} from "lucide-react";
import Header from "../components/ui/Header";
import { localNow } from "../events/model.mjs";
import {
  read,
  commit,
  summary,
  format,
  dateFR,
  kinds,
  methods,
  signed,
  makeRow,
  csv,
  validate,
} from "./ledger.mjs";
import { downloadReceipt } from "./receipt.mjs";
import "./treasury.css";

function download(text, name) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([text], {
      type: name.endsWith("json")
        ? "application/json"
        : "text/csv;charset=utf-8",
    }),
  );
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
function Entry({ cards, initial, today, onSave, close }) {
  const ref = useRef(null);
  const [kind, setKind] = useState(initial.kind),
    [error, say] = useState("");
  useEffect(() => {
    ref.current.showModal();
  }, []);
  function submit(e) {
    e.preventDefault();
    try {
      const form = new FormData(e.currentTarget);
      const row = makeRow(
        form,
        cards.find((c) => c.id === form.get("member")),
        today,
      );
      onSave(row);
      close();
    } catch (err) {
      say(err.message);
    }
  }
  const dues = kind === "dues";
  const usable = cards.filter((c) => !c.disabled);
  return (
    <dialog ref={ref} onCancel={close} aria-label="Nouvelle opération">
      <form onSubmit={submit}>
        <div className="ma-row">
          <h2>Nouvelle opération</h2>
          <button type="button" onClick={close} aria-label="Fermer">
            <X />
          </button>
        </div>
        <div className="ma-form">
          <label>
            Nature
            <select
              name="kind"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              {Object.entries(kinds).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Date
            <input
              required
              name="date"
              type="date"
              max={today}
              defaultValue={today}
            />
          </label>
          <label>
            Montant en MAD
            <input
              name="amount"
              required
              inputMode="decimal"
              placeholder="150,00"
              maxLength={11}
            />
          </label>
          <label>
            Mode
            <select name="method">
              {methods.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          {dues ? (
            <React.Fragment key="dues">
              <label>
                Carte de membre
                <select
                  name="member"
                  required
                  defaultValue={initial.member || ""}
                >
                  <option value="">Sélectionner</option>
                  {usable.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} · {c.id.slice(-6)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Année de cotisation
                <input
                  type="number"
                  required
                  min="1900"
                  max="9999"
                  name="year"
                  defaultValue={initial.year || today.slice(0, 4)}
                />
              </label>
            </React.Fragment>
          ) : (
            <React.Fragment key={kind}>
              <label>
                {kind === "opening"
                  ? "Compte"
                  : kind === "expense"
                    ? "Bénéficiaire"
                    : "Versé par"}
                <input
                  name="party"
                  required
                  maxLength={65}
                  placeholder={
                    kind === "opening" ? "Caisse AMJ" : "Nom ou organisme"
                  }
                />
              </label>
              <label>
                Libellé
                <input
                  required
                  name="label"
                  maxLength={82}
                  defaultValue={kind === "opening" ? "Solde initial" : ""}
                />
              </label>
            </React.Fragment>
          )}
        </div>
        {dues && (
          <p>
            {usable.length ? (
              "Une cotisation par carte et par année."
            ) : (
              <Link className="underline" to="/cartes">
                Créez ou réactivez une carte pour continuer.
              </Link>
            )}
          </p>
        )}
        {kind === "opening" && (
          <p>
            Le solde initial augmente le solde disponible sans compter comme
            recette. Saisissez-le une seule fois par compte.
          </p>
        )}
        <p role="alert">{error}</p>
        <button className="ma-primary" disabled={dues && !usable.length}>
          <Check size={16} />
          Enregistrer
        </button>
      </form>
    </dialog>
  );
}
function Trend({ rows, today }) {
  const end = new Date(today.slice(0, 7) + "-01T12:00:00Z");
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(end);
    d.setUTCMonth(end.getUTCMonth() + i - 5);
    return {
      label: d.toLocaleDateString("fr-FR", { month: "short", timeZone: "UTC" }),
      ...summary(
        rows.filter((r) => r.date.startsWith(d.toISOString().slice(0, 7))),
      ),
    };
  });
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  return (
    <section className="ma-panel">
      <h2>Six derniers mois</h2>
      <div className="cash-chart">
        {months.map((m) => (
          <div key={m.label}>
            <div className="cash-bars">
              {["income", "expense"].map((type) => {
                const caption =
                  (type === "income" ? "Recettes " : "Dépenses ") +
                  format(m[type]);
                return (
                  <i
                    key={type}
                    tabIndex={0}
                    aria-label={m.label + " " + caption}
                    data-hint={caption}
                    style={{
                      height:
                        Math.max(m[type] ? 3 : 0, (100 * m[type]) / max) + "%",
                    }}
                  />
                );
              })}
            </div>
            {m.label}
          </div>
        ))}
      </div>
      <p className="cash-key">
        <span>Recettes</span>
        <span>Dépenses</span>
      </p>
    </section>
  );
}
function positions(cards, rows, year) {
  const paid = new Map(
    rows
      .filter((r) => r.kind === "dues" && !r.voidReason && r.year === year)
      .map((r) => [r.member, r]),
  );
  return cards
    .filter(
      (c) =>
        paid.has(c.id) ||
        (c.start.slice(0, 4) <= year && c.end.slice(0, 4) >= year),
    )
    .map((c) => ({ ...c, receipt: paid.get(c.id) }));
}
function load() {
  try {
    return { rows: read(localStorage) };
  } catch {
    return { rows: [], error: true };
  }
}
function getCards() {
  try {
    const cards = JSON.parse(localStorage.getItem("amj.cards.v1") || "[]");
    return Array.isArray(cards)
      ? cards.filter((c) =>
          ["name", "id", "start", "end"].every(
            (k) => typeof c?.[k] === "string",
          ),
        )
      : [];
  } catch {
    return [];
  }
}
export default function Treasury() {
  const {search:routeQuery}=useLocation();
  useEffect(()=>{if(new URLSearchParams(routeQuery).get("vue")==="cotisations") show("Cotisations")},[routeQuery]);
  const [{ rows, error }, set] = useState(load);
  const [cards, refresh] = useState(getCards);
  const [form, edit] = useState(null),
    [note, say] = useState(""),
    [tab, show] = useState("Journal");
  const today = localNow().slice(0, 10);
  const [year, chooseYear] = useState(today.slice(0, 4)),
    [search, query] = useState(""),
    [period, month] = useState(""),
    [type, filter] = useState("");
  useEffect(() => {
    const sync = () => refresh(getCards());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const all = summary(rows);
  const visible = rows
    .filter(
      (r) =>
        (!period || r.date.startsWith(period)) &&
        (!type || r.kind === type) &&
        [r.label, r.party, r.member, r.id, r.method]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const total = summary(visible);
  const members = positions(cards, rows, year);
  const years = Array.from(
    new Set([
      year,
      ...[-2, -1, 0, 1].map((n) => String(Number(today.slice(0, 4)) + n)),
      ...rows.map((r) => r.year).filter(Boolean),
      ...cards.flatMap((c) => [c.start.slice(0, 4), c.end.slice(0, 4)]),
    ]),
  )
    .sort()
    .reverse();
  function write(next, msg) {
    if (error) throw Error("Stockage inaccessible.");
    commit(localStorage, rows, next);
    set({ rows: next });
    say(msg);
  }
  function add(r) {
    if (
      r.kind === "opening" &&
      rows.some(
        (v) => v.kind === "opening" && !v.voidReason && v.method === r.method,
      )
    )
      throw Error(
        "Un solde initial existe déjà pour ce mode. Annulez-le pour le corriger.",
      );
    write([r, ...rows], "Opération enregistrée · " + r.id);
    if (r.year) chooseYear(r.year);
    month("");
    filter("");
    query("");
    show("Journal");
  }
  function cancel(r) {
    const reason = window.prompt(
      "Motif d’annulation de " +
        r.id +
        " · " +
        format(r.amount) +
        " (160 caractères maximum)",
    );
    if (!reason?.trim()) return;
    try {
      write(
        rows.map((v) =>
          v.id === r.id ? { ...v, voidReason: reason.trim() } : v,
        ),
        "Opération annulée. Le journal conserve son historique.",
      );
    } catch (e) {
      say(e.message);
    }
  }
  async function restore(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      if (backup.format !== "amj.treasury.v1")
        throw Error("Cette sauvegarde ne correspond pas à la trésorerie.");
      const data = validate(backup.rows);
      if (
        !confirm(
          "Remplacer le journal de cet appareil par " +
            data.length +
            " opération(s) ? Une copie du journal actuel sera téléchargée.",
        )
      )
        return;
      if (rows.length) backupAll();
      write(data, "Sauvegarde restaurée.");
      filter("");
      query("");
      month("");
    } catch (e) {
      say("Import impossible. " + e.message);
    }
  }
  function backupAll() {
    download(
      JSON.stringify({ format: "amj.treasury.v1", rows }, null, 2),
      "AMJ-journal-" + today + ".json",
    );
  }
  function pdf(r) {
    downloadReceipt(r).catch(() =>
      say("Création du PDF impossible. Vérifiez la présence du logo AMJ."),
    );
  }
  if (error)
    return (
      <>
        <Header />
        <main className="ma">
          <div className="ma-wrap">
            Journal illisible. Vérifiez le stockage du navigateur. Aucune donnée
            modifiée.
          </div>
        </main>
      </>
    );
  return (
    <>
      <Header />
      <main className="ma cash">
        <div className="ma-wrap">
          <small>
            <Link to="/impact-dashboard">TABLEAU DE BORD</Link> / AMJ MAROC
          </small>
          <div className="ma-row">
            <h1>Trésorerie</h1>
            <div className="ma-buttons">
              <button onClick={() => edit({ kind: "dues", year })}>
                <Users size={17} />
                Cotisation
              </button>
              <button
                className="ma-primary"
                onClick={() => edit({ kind: "expense" })}
              >
                <Plus size={18} />
                Nouvelle opération
              </button>
            </div>
          </div>
          <p>
            Journal local en dirhams · Les budgets des projets restent séparés.
            Aucune transaction bancaire n’est déclenchée.
          </p>
          <div className="ma-kpis">
            {[
              [Wallet, "Solde disponible", all.balance],
              [ArrowDownLeft, "Recettes", all.income],
              [ArrowUpRight, "Dépenses", all.expense],
              [Users, "Cotisations incluses", all.dues],
            ].map(([Icon, title, value]) => (
              <div key={title}>
                <Icon size={21} />
                <b>{format(value)}</b>
                {title}
              </div>
            ))}
          </div>
          <div className="cash-panels">
            <Trend rows={rows} today={today} />
            <section className="ma-panel">
              <h2>Répartition du solde</h2>
              {[
                ["Caisse · espèces", all.cash],
                ["Banque · hors espèces", all.bank],
                ["Soldes initiaux inclus", all.opening],
              ].map(([name, value]) => (
                <div className="ma-row cash-part" key={name}>
                  <span>{name}</span>
                  <b>{format(value)}</b>
                </div>
              ))}
              <p>
                Les cotisations figurent déjà dans les recettes. Les annulations
                sont exclues des totaux.
              </p>
            </section>
          </div>
          <div className="ma-buttons">
            {["Journal", "Cotisations", "Sauvegarde"].map((t) => (
              <button
                key={t}
                aria-pressed={tab === t}
                onClick={() => {
                  say("");
                  show(t);
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <p role="status">{note}</p>
          <section className="ma-panel">
            {tab === "Journal" ? (
              <>
                <div className="ma-row">
                  <h2>Journal des opérations</h2>
                  <button
                    disabled={!visible.length}
                    onClick={() =>
                      download(
                        csv(visible),
                        "AMJ-operations-" + (period || today) + ".csv",
                      )
                    }
                  >
                    <Download size={16} />
                    Exporter CSV
                  </button>
                </div>
                <div className="ma-tools">
                  <input
                    type="search"
                    aria-label="Recherche"
                    placeholder="Nom, libellé ou numéro…"
                    value={search}
                    onChange={(e) => query(e.target.value)}
                  />
                  <select
                    aria-label="Période"
                    value={period}
                    onChange={(e) => month(e.target.value)}
                  >
                    <option value="">Tous les mois</option>
                    {[...new Set(rows.map((r) => r.date.slice(0, 7)))]
                      .sort()
                      .reverse()
                      .map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                  </select>
                  <select
                    aria-label="Nature"
                    value={type}
                    onChange={(e) => filter(e.target.value)}
                  >
                    <option value="">Toutes les opérations</option>
                    {Object.entries(kinds).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      filter("");
                      query("");
                      month("");
                    }}
                  >
                    Effacer
                  </button>
                </div>
                {!rows.length ? (
                  <div className="cash-empty">
                    <Wallet />
                    <h3>Votre journal est vide</h3>
                    <p>
                      Commencez avec un solde initial ou saisissez directement
                      une opération.
                    </p>
                    <button onClick={() => edit({ kind: "opening" })}>
                      Saisir un solde initial
                    </button>
                  </div>
                ) : (
                  <p>
                    {visible.length} résultat(s) · Total net de la sélection,
                    soldes initiaux inclus <b>{format(total.balance)}</b>
                  </p>
                )}
                {visible.map((r) => (
                  <div
                    key={r.id}
                    className="cash-entry"
                    data-cancelled={!!r.voidReason}
                  >
                    <div>
                      <small>
                        {dateFR(r.date)} · {kinds[r.kind]}
                      </small>
                      <h3>{r.label}</h3>
                      <p>
                        {r.party} · {r.method}
                      </p>
                      <p>{r.id}</p>
                      {r.voidReason && <b>Annulée · {r.voidReason}</b>}
                    </div>
                    <strong>
                      {signed(r) > 0 ? "+" : ""}
                      {format(signed(r))}
                    </strong>
                    <div className="ma-buttons">
                      {!r.voidReason && (
                        <>
                          <button onClick={() => pdf(r)}>
                            <FileText size={16} />
                            PDF
                          </button>
                          <button onClick={() => cancel(r)}>Annuler</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </>
            ) : tab === "Cotisations" ? (
              <>
                <div className="ma-row">
                  <h2>Cotisations annuelles</h2>
                  <select
                    aria-label="Année"
                    value={year}
                    onChange={(e) => chooseYear(e.target.value)}
                  >
                    {years.map((y) => (
                      <option key={y}>{y}</option>
                    ))}
                  </select>
                </div>
                <p>
                  {members.filter((m) => m.receipt).length} / {members.length}{" "}
                  cartes avec cotisation enregistrée · Les reçus des anciennes
                  cartes restent dans le journal.
                </p>
                {!members.length && (
                  <Link to="/cartes" className="ma-primary">
                    Accéder aux cartes
                  </Link>
                )}
                {members.map((c) => (
                  <div key={c.id} className="cash-entry">
                    <div>
                      <b>{c.name}</b>
                      <p>
                        {c.id}
                        {c.disabled ? " · Suspendue" : ""}
                      </p>
                    </div>
                    <strong>
                      {c.receipt ? format(c.receipt.amount) : "Non enregistrée"}
                    </strong>
                    {c.receipt ? (
                      <button onClick={() => pdf(c.receipt)}>Reçu PDF</button>
                    ) : (
                      <button
                        disabled={c.disabled}
                        onClick={() =>
                          edit({ kind: "dues", year, member: c.id })
                        }
                      >
                        Enregistrer
                      </button>
                    )}
                  </div>
                ))}
              </>
            ) : (
              <>
                <h2>Sauvegarde du journal</h2>
                <p>
                  Ce navigateur est le seul emplacement du journal. Exportez une
                  copie avant de changer d’appareil ou d’effacer les données du
                  site. Le fichier contient les noms et les montants. Les cartes
                  et les photos sont exclues.
                </p>
                <div className="ma-buttons">
                  <button className="ma-primary" onClick={backupAll}>
                    Sauvegarder en JSON
                  </button>
                  <label>
                    Restaurer un journal{" "}
                    <input type="file" accept=".json" onChange={restore} />
                  </label>
                </div>
              </>
            )}
          </section>
          {form && (
            <Entry
              initial={form}
              cards={cards}
              today={today}
              close={() => edit(null)}
              onSave={add}
            />
          )}
        </div>
      </main>
    </>
  );
}
