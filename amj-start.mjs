import { createServer } from "vite";
import { homedir } from "node:os";
import { join } from "node:path";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { account, service } from "./amj-auth.mjs";

const folder = join(homedir(), ".amj-gestion");
const file = join(folder, "admin.json");
async function setup() {
  let hidden = false;
  const output = new Writable({
    write(chunk, encoding, done) {
      if (!hidden) process.stdout.write(chunk);
      done();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  rl.on("SIGINT", () => process.exit(130));
  async function secret(prompt) {
    process.stdout.write(prompt);
    hidden = true;
    const result = await rl.question("");
    hidden = false;
    console.log();
    return result;
  }
  try {
    console.log("AMJ • Création du compte administrateur local");
    const email = await rl.question("Adresse e-mail : ");
    const pass = await secret(
      "Mot de passe (12 caractères minimum, saisie masquée) : ",
    );
    if (pass !== (await secret("Confirmer le mot de passe : ")))
      throw Error("Les mots de passe ne correspondent pas.");
    const admin = await account(email, pass);
    await mkdir(folder, { mode: 0o700, recursive: true });
    const temp = file + "." + process.pid;
    await writeFile(temp, JSON.stringify(admin), { mode: 0o600, flag: "wx" });
    await rename(temp, file);
    return admin;
  } finally {
    rl.close();
  }
}
async function start() {
  let admin;
  if (!process.argv.includes("--reset")) {
    try {
      admin = JSON.parse(await readFile(file, "utf8"));
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
  }
  if (!admin) admin = await setup();
  const server = await createServer({
    server: { host: "localhost", cors: false, strictPort: true, https: false },
    plugins: [
      {
        name: "amj-local-access",
        enforce: "pre",
        configureServer(vite) {
          vite.middlewares.use(service(admin));
        },
      },
    ],
  });
  await server.listen();
  server.printUrls();
}
start().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
