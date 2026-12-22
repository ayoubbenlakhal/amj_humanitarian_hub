import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const hash = (password, salt) =>
  derive(password, salt, 64, {
    N: 131072,
    r: 8,
    p: 1,
    maxmem: 192 * 1024 * 1024,
  });

export async function account(email, password) {
  email = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    throw Error("Adresse e-mail invalide.");
  if (password.length < 12 || password.length > 256 || !password.trim())
    throw Error("Choisissez un mot de passe de 12 à 256 caractères.");
  const salt = randomBytes(32).toString("hex");
  return { email, salt, digest: (await hash(password, salt)).toString("hex") };
}

export function service(admin, now = Date.now) {
  const sessions = new Map();
  const lifetime = 30 * 60000;
  let attempts = [],
    busy = false;
  return async (req, res, next) => {
    if (!req.url.startsWith("/api/amj/")) return next();
    function send(status, body = {}) {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(body));
    }
    const host = req.headers.host;
    if (
      !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
      req.headers.origin !== "http://" + host ||
      req.method !== "POST" ||
      req.headers["content-type"] !== "application/json"
    )
      return send(403);
    for (const [key, until] of sessions)
      if (until <= now()) sessions.delete(key);
    const token = req.headers.authorization?.match(
      /^Bearer ([a-f0-9]{64})$/,
    )?.[1];
    if (req.url === "/api/amj/logout") {
      sessions.delete(token);
      return send(200);
    }
    if (req.url === "/api/amj/session") {
      if (!sessions.has(token)) return send(401);
      sessions.set(token, now() + lifetime);
      return send(200, { email: admin.email });
    }
    if (req.url !== "/api/amj/login") return send(404);
    attempts = attempts.filter((t) => now() - t < 60000);
    if (attempts.length >= 5 || busy) return send(429);
    busy = true;
    try {
      attempts.push(now());
      let raw = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 4096) return send(413);
      }
      const { email, password } = JSON.parse(raw);
      if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        password.length > 256
      )
        return send(400);
      const result = await hash(password, admin.salt);
      if (
        !timingSafeEqual(result, Buffer.from(admin.digest, "hex")) ||
        email.trim().toLowerCase() !== admin.email
      )
        return send(401);
      attempts = [];
      const key = randomBytes(32).toString("hex");
      sessions.set(key, now() + lifetime);
      send(200, { token: key, email: admin.email });
    } catch {
      send(400);
    } finally {
      busy = false;
    }
  };
}
