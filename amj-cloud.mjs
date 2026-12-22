import { scrypt } from "node:crypto";
import { promisify } from "node:util";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export default action => async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");

  const fail = code => res.status(code).json({ ok: false });

  if (req.method !== "POST") return fail(405);

  if (req.headers.origin !== "https://" + req.headers.host ||
      req.headers["content-type"]?.split(";")[0] !== "application/json")
    return fail(403);

  const cookie = (value, age) => res.setHeader("Set-Cookie",
    "__Host-amj=" + value +
    "; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=" + age);

  if (action === "logout") {
    cookie("", 0);
    return res.json({ ok: true });
  }

  const key = process.env.AMJ_PASSWORD?.trim();

  if (!key || !/^[a-f0-9]{64}$/.test(key)) return fail(503);

  const sign = s =>
    createHmac("sha256", key).update(s).digest("hex");

  const same = (a,b) =>
    timingSafeEqual(Buffer.from(a), Buffer.from(b));

  const now = Math.floor(Date.now()/1000);
  let token;

  if (action === "login") {
    const { email, password } = req.body || {};

    const config = process.env.AMJ_LOGIN_HASH?.trim();
    if (!/^[a-f0-9]{32}:[a-f0-9]{64}$/.test(config || ""))
      return fail(503);

    if (typeof password !== "string" || password.length > 256 ||
        typeof email !== "string" ||
        email.trim().toLowerCase() !== "ayohal@amj.ma")
      return fail(401);

    const [salt, hash] = config.split(":");
    const result = await promisify(scrypt)(
      password.normalize("NFC"), salt, 32,
      { N: 32768, r: 8, p: 3, maxmem: 67108864 }
    );

    if (!same(result.toString("hex"), hash))
      return fail(401);
    token = randomBytes(32).toString("hex");

  } else if (action === "session") {
    token = req.headers.authorization?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];

    const c = req.headers.cookie?.match(/(?:^|; *)__Host-amj=(\d{10})\.([a-f0-9]{64})(?:;|$)/);

    if (!token || !c || Number(c[1]) <= now ||
        !same(c[2], sign(token + "." + c[1])))
      return fail(401);

  } else return fail(404);

  const expires = now + 1800;

  cookie(expires + "." + sign(token + "." + expires), 1800);

  return res.json({ token });
};
