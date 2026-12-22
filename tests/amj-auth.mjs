import { createServer } from "node:http";
import assert from "node:assert/strict";
import { account, service } from "../amj-auth.mjs";
import { randomUUID } from "node:crypto";
let time = 0;
const email = "test@example.invalid",
  password = randomUUID();
const admin = await account(email, password);
assert.ok(!JSON.stringify(admin).includes(password));
await assert.rejects(account(email, "court"));
const server = createServer(service(admin, () => time));
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
const post = (action, body = {}, token = "", from = origin) =>
  fetch(origin + "/api/amj/" + action, {
    method: "POST",
    headers: {
      origin: from,
      "content-type": "application/json",
      authorization: "Bearer " + token,
    },
    body: JSON.stringify(body),
  });
try {
  assert.equal((await post("session")).status, 401);
  assert.equal(
    (await post("login", { email, password }, "", "https://example.invalid"))
      .status,
    403,
  );
  assert.equal(
    (await post("login", { email, password: "invalid" })).status,
    401,
  );
  const login = async () =>
    (await (await post("login", { email, password })).json()).token;
  const first = await login();
  assert.equal((await post("session", {}, first)).status, 200);
  await post("logout", {}, first);
  assert.equal((await post("session", {}, first)).status, 401);
  const second = await login();
  time += 1800000;
  assert.equal((await post("session", {}, second)).status, 401);
  for (let i = 0; i < 5; i++)
    assert.equal((await post("login", {})).status, 400);
  assert.equal((await post("login", { email, password })).status, 429);
  time += 61000;
  assert.ok(await login());
  console.log("AMJ · Authentication OK");
} finally {
  server.close();
}
