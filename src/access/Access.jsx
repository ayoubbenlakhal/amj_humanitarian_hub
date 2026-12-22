import React, { useEffect, useState } from "react";
import { Link, matchRoutes, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Logo, Theme, sections } from "../desk/Shell";
import "./login.css";

const privateRoutes = sections.map(([path]) => ({ path }));
const key = "amj.admin.session";
async function request(action, token, data = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const response = await fetch("/api/amj/" + action, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(10000),
  });
  if (response.status === 401)
    throw Error("Adresse e-mail ou mot de passe incorrect.");
  if (response.status === 429)
    throw Error("Veuillez patienter une minute avant de réessayer.");
  if (!response.ok) throw Error();
  return response.json();
}
function Login({ enter, notice }) {
  const [visible, reveal] = useState(false);
  const [busy, wait] = useState(false);
  const [message, say] = useState(notice);
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    wait(true);
    say("");
    try {
      const { token } = await request("login", null, data);
      if (!token) throw Error();
      sessionStorage.setItem(key, token);
      enter(token);
    } catch (err) {
      say(
        /^(Adresse e-mail|Veuillez patienter)/.test(err.message)
          ? err.message
          : "Connexion indisponible. Lancez node amj-start.mjs dans le terminal et autorisez le stockage de session.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <main className="amj-access">
      <header>
        <Link to="/">
          <ArrowLeft size={17} /> Retour au site
        </Link>
        <Theme />
      </header>
      <section>
        <aside>
          <Logo />
          <div>
            <small>ASSOCIATION AMBITION JEUNES</small>
            <h1>
              Ensemble,
              <br />
              <em>pour le Maroc.</em>
            </h1>
          </div>
          <p>
            <ShieldCheck size={19} /> Espace réservé à l’administration
          </p>
        </aside>
        <form onSubmit={submit}>
          <small>AMJ &nbsp; / &nbsp; GESTION</small>
          <h2>Connexion</h2>
          <p>Utilisez votre compte administrateur local.</p>
          <label htmlFor="amj-mail">Adresse e-mail</label>
          <div>
            <Mail size={18} />
            <input
              id="amj-mail"
              name="email"
              autoComplete="username"
              type="email"
              required
              maxLength={254}
              placeholder="nom@exemple.ma"
            />
          </div>
          <label htmlFor="amj-pass">Mot de passe</label>
          <div>
            <LockKeyhole size={18} />
            <input
              id="amj-pass"
              name="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              required
              maxLength={256}
            />
            <button
              type="button"
              onClick={() => reveal(!visible)}
              aria-label={
                (visible ? "Masquer" : "Afficher") + " le mot de passe"
              }
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {message && <p role="alert">{message}</p>}
          <button disabled={busy}>
            {busy ? "Vérification…" : "Se connecter"} <ArrowRight size={19} />
          </button>
          <p className="timeout">Déconnexion après 30 minutes d’inactivité.</p>
        </form>
      </section>
    </main>
  );
}

function Protected({ children }) {
  const [token, set] = useState(null);
  const [checking, check] = useState(true);
  const [notice, say] = useState("");
  useEffect(() => {
    let live = true;
    async function restore() {
      try {
        const saved = sessionStorage.getItem(key);
        if (!saved) return;
        await request("session", saved);
        if (live) set(saved);
      } catch {
        if (live) say("Session indisponible. Veuillez vous reconnecter.");
      } finally {
        if (live) check(false);
      }
    }
    restore();
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!token) return;
    let live = true,
      last = Date.now(),
      verified = last,
      pending = false;
    function lock(message) {
      if (!live) return;
      live = false;
      sessionStorage.removeItem(key);
      set(null);
      say(message);
      request("logout", token).catch(() => {});
    }
    const leave = () => lock("Vous êtes déconnecté.");
    function verify(event) {
      const now = Date.now();
      if (now - last >= 1800000)
        return lock("Session expirée. Veuillez vous reconnecter.");
      if (event && event.type !== "pageshow") last = now;
      if (
        pending ||
        !live ||
        (event?.type !== "pageshow" &&
          (last <= verified || now - verified < 30000))
      )
        return;
      verified = now;
      pending = true;
      request("session", token)
        .catch(() => lock("Session interrompue. Veuillez vous reconnecter."))
        .finally(() => {
          pending = false;
        });
    }
    const timer = setInterval(verify, 5000);
    const events = ["pointerdown", "keydown", "scroll", "pageshow"];
    events.forEach((name) => window.addEventListener(name, verify, true));
    window.addEventListener("amj:logout", leave);
    return () => {
      live = false;
      clearInterval(timer);
      events.forEach((name) => window.removeEventListener(name, verify, true));
      window.removeEventListener("amj:logout", leave);
    };
  }, [token]);
  if (checking) return <p role="status">Vérification de la session…</p>;
  return token ? children : <Login enter={set} notice={notice} />;
}

export default function Access({ children }) {
  const location = useLocation();
  if (!matchRoutes(privateRoutes, location)) return children;
  // Keep the requested URL, including agenda IDs and the optional member callback.
  return <Protected>{children}</Protected>;
}
