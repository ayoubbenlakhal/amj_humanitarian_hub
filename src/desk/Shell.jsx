import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutGrid,
  FolderKanban,
  Users,
  IdCard,
  CalendarDays,
  Wallet,
  Bell,
  Sun,
  Moon,
  PanelLeft,
  ArrowUpRight,
  Menu,
  X,
  ChevronRight,
  Monitor,
  LogOut,
} from "lucide-react";
import { snapshot } from "./model.mjs";

const get = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const put = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};
const modeKey = "amj.theme";
document.documentElement.dataset.amj =
  get(modeKey) === "dark" ? "dark" : "light";
export function Theme() {
  const [dark, set] = useState(document.documentElement.dataset.amj === "dark");
  const title = dark ? "Mode clair" : "Mode sombre";
  return (
    <button
      type="button"
      className="amj-mode"
      title={title}
      aria-label={title}
      onClick={() => {
        const mode = dark ? "light" : "dark";
        document.documentElement.dataset.amj = mode;
        put(modeKey, mode);
        set(!dark);
      }}
    >
      {dark ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}
export function Logo() {
  return (
    <Link className="amj-logo" to="/" aria-label="AMJ accueil">
      <img src="/amj.webp" alt="Association Ambition Jeunes" />
    </Link>
  );
}
export const sections = [
  ["/gestion", "Vue d’ensemble", LayoutGrid],
  ["/impact-dashboard", "Projets", FolderKanban],
  ["/agenda", "Agenda et présences", CalendarDays],
  ["/cartes", "Cartes de membre", IdCard],
  ["/membres", "Membres", Users],
  ["/tresorerie", "Trésorerie", Wallet],
];
export function Shell({ members }) {
  const pathname = useLocation().pathname.toLowerCase().replace(/\/+$/, "");
  const [collapsed, set] = useState(() => get("amj.compact") === "1");
  const [alerts, show] = useState(false);
  const [items, update] = useState([]);
  const drawer = useRef(null),
    bell = useRef(null);
  const title = sections.find(([url]) => url === pathname)?.[1];
  useEffect(() => {
    function refresh() {
      update(snapshot().reminders);
    }
    refresh();
    const timer = setInterval(refresh, 60000);
    window.addEventListener("storage", refresh);
    function close(e) {
      if (!bell.current?.contains(e.target)) show(false);
    }
    document.addEventListener("pointerdown", close);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", refresh);
      document.removeEventListener("pointerdown", close);
    };
  }, []);
  const nav = (
    <>
      <div className="org">
        <Logo />
        <span>
          Ambition Jeunes<small>MAROC</small>
        </span>
      </div>
      <nav aria-label="Gestion AMJ">
        {sections
          .filter(([url]) => members || url !== "/membres")
          .map(([url, label, Icon]) => (
            <Link
              key={url}
              aria-label={label}
              title={label}
              aria-current={pathname === url ? "page" : undefined}
              to={url}
              onClick={() => drawer.current?.close()}
            >
              <Icon size={19} />
              <span>{label}</span>
            </Link>
          ))}
      </nav>
      <footer>
        <Link to="/" title="Site public" aria-label="Site public">
          <ArrowUpRight size={20} />
          <span>Site public</span>
        </Link>
      </footer>
    </>
  );
  return (
    <div
      className="desk-shell"
      data-mini={collapsed}
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
      }}
    >
      <aside className="desk-rail">{nav}</aside>
      <dialog ref={drawer} className="desk-drawer" aria-label="Menu de gestion">
        <button onClick={() => drawer.current.close()} aria-label="Fermer">
          <X />
        </button>
        {nav}
      </dialog>
      <header className="desk-top">
        <button
          className="desk-size"
          aria-label={collapsed ? "Agrandir le menu" : "Réduire le menu"}
          aria-expanded={!collapsed}
          onClick={() => {
            put("amj.compact", collapsed ? "0" : "1");
            set(!collapsed);
          }}
        >
          <PanelLeft size={19} />
        </button>
        <button
          className="desk-menu"
          aria-label="Ouvrir le menu"
          onClick={() => drawer.current.showModal()}
        >
          <Menu />
        </button>
        <span className="crumb">
          Gestion <ChevronRight size={15} />
        </span>
        <b>{title}</b>
        <span className="desk-spacer" />
        {pathname !== "/membres" && (
          <small>
            <Monitor size={14} /> Données locales
          </small>
        )}
        <Theme />
        <div className="desk-alerts" ref={bell}>
          <button
            aria-label={"Rappels (" + items.length + ")"}
            aria-expanded={alerts}
            onClick={() => {
              update(snapshot().reminders);
              show(!alerts);
            }}
          >
            <Bell size={19} />
            {items.length > 0 && <i />}
          </button>
          {alerts && (
            <section>
              <h3>Rappels</h3>
              {items.length ? (
                items.map(([text, url], i) => (
                  <Link key={i} to={url} onClick={() => show(false)}>
                    {text}
                    <ChevronRight size={16} />
                  </Link>
                ))
              ) : (
                <p>Aucun rappel pour le moment.</p>
              )}
            </section>
          )}
        </div>
        <button type="button" title="Se déconnecter de Gestion" aria-label="Se déconnecter de Gestion"
          onClick={() => window.dispatchEvent(new Event("amj:logout"))}>
          <LogOut size={19} />
        </button>
      </header>
    </div>
  );
}
