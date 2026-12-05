// Create or update an admin user.
//   npm run admin:create
// Prompts for e-mail, name, role and password (hidden). The password goes
// straight into a bcrypt hash — never logged or stored in plain text.
//
// Non-interactive (CI / provisioning):
//   ADMIN_EMAIL=... ADMIN_NAME=... ADMIN_ROLE=ADMIN ADMIN_PASSWORD=... npm run admin:create
import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";

const ROLES = ["EDITOR", "ADMIN", "SUPER_ADMIN"] as const;
type Role = (typeof ROLES)[number];

const CTRL_C = String.fromCharCode(3);
const CTRL_D = String.fromCharCode(4);
const BACKSPACE = new Set([String.fromCharCode(8), String.fromCharCode(127)]);

const prisma = new PrismaClient({
  adapter: new PrismaPg(
    new Pool({ connectionString: process.env.DATABASE_URL, max: 2 }),
  ),
});

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/** Read a line without echoing it back to the terminal. */
function readHidden(prompt: string): Promise<string> {
  stdout.write(prompt);
  return new Promise((resolve) => {
    let value = "";
    const onData = (buf: Buffer) => {
      const s = buf.toString("utf8");
      if (s === CTRL_C) {
        stdout.write("\n");
        process.exit(1);
      } else if (s === "\r" || s === "\n" || s === CTRL_D) {
        stdin.removeListener("data", onData);
        stdin.setRawMode?.(false);
        stdin.pause();
        stdout.write("\n");
        resolve(value);
      } else if (BACKSPACE.has(s)) {
        value = value.slice(0, -1);
      } else {
        value += s;
      }
    };
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.on("data", onData);
  });
}

async function main() {
  const rl = createInterface({ input: stdin, output: stdout });

  const email = (process.env.ADMIN_EMAIL ?? (await rl.question("E-posta: ")))
    .trim()
    .toLowerCase();
  if (!isEmail(email)) throw new Error(`Gecersiz e-posta: ${email}`);

  const existing = await prisma.adminUser.findUnique({ where: { email } });

  const name =
    (
      process.env.ADMIN_NAME ??
      (await rl.question(`Isim${existing ? ` [${existing.name}]` : ""}: `))
    ).trim() ||
    existing?.name ||
    "";
  if (!name) throw new Error("Isim gerekli.");

  const roleRaw = (
    process.env.ADMIN_ROLE ??
    (await rl.question(
      `Rol (${ROLES.join(" / ")})${existing ? ` [${existing.role}]` : " [ADMIN]"}: `,
    ))
  )
    .trim()
    .toUpperCase();
  const role: Role = (ROLES as readonly string[]).includes(roleRaw)
    ? (roleRaw as Role)
    : ((existing?.role as Role | undefined) ?? "ADMIN");

  rl.close();

  const password = process.env.ADMIN_PASSWORD ?? (await readHidden("Parola: "));
  if (password.length < 10) throw new Error("Parola en az 10 karakter olmali.");
  if (!process.env.ADMIN_PASSWORD) {
    const again = await readHidden("Parola (tekrar): ");
    if (again !== password) throw new Error("Parolalar eslesmedi.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.adminUser.upsert({
    where: { email },
    update: { name, role, passwordHash, isActive: true },
    create: { email, name, role, passwordHash },
  });

  console.log(
    `\n${existing ? "Guncellendi" : "Olusturuldu"}: ${user.email} - ${user.role}`,
  );
}

main()
  .catch((err) => {
    console.error(`\nHata: ${err instanceof Error ? err.message : err}`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
