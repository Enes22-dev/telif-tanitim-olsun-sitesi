import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import sanitizeHtml from "sanitize-html";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "../src/generated/prisma/client";
import { RICH_TEXT_SANITIZE_OPTIONS } from "../src/lib/sanitize-options";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.DB_POOL_MAX ?? 5),
});
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

/**
 * Idempotent seed. It restores the site to its shipped defaults: the exact
 * content, media library and legal texts captured in `seed-data/snapshot.json`,
 * plus the bundled media files in `seed-data/uploads/`. Safe to re-run — every
 * write is an upsert, so it never deletes rows an editor added later.
 *
 *   npm run db:seed
 *
 * To refresh the snapshot from a running instance, use `scripts/dump-seed.mts`.
 */

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_FILE = path.join(HERE, "seed-data", "snapshot.json");
const ASSET_SRC = path.join(HERE, "seed-data", "uploads");
const UPLOADS_DIR =
  process.env.UPLOADS_DIR || path.join(process.cwd(), "uploads");

type Row = Record<string, unknown>;
type Snapshot = {
  siteSettings: Row[];
  phoneNumbers: Row[];
  openingHours: Row[];
  socialLinks: Row[];
  ctas: Row[];
  hero: Row[];
  backgrounds: Row[];
  homepageSections: Row[];
  homepageValues: Row[];
  aboutPage: Row[];
  aboutSections: Row[];
  reservationSettings: Row[];
  legalPages: Row[];
  mediaAssets: Row[];
};

const DATE_KEYS = new Set(["createdAt", "publishedAt", "effectiveDate"]);
const RICH_KEYS = new Set(["bodyHtml", "descriptionHtml", "introHtml"]);

const clean1 = (s: string) => sanitizeHtml(s, RICH_TEXT_SANITIZE_OPTIONS);

/** Run every rich-HTML value (top-level + `i18n` leaves) through the sanitizer. */
function sanitizeRich(row: Row): Row {
  const out: Row = { ...row };
  for (const k of RICH_KEYS) {
    if (typeof out[k] === "string") out[k] = clean1(out[k] as string);
  }
  const i18n = out.i18n;
  if (i18n && typeof i18n === "object") {
    for (const loc of Object.values(i18n as Record<string, unknown>)) {
      if (!loc || typeof loc !== "object") continue;
      const bag = loc as Record<string, unknown>;
      for (const k of RICH_KEYS) {
        if (typeof bag[k] === "string") bag[k] = clean1(bag[k] as string);
      }
    }
  }
  return out;
}

/** Drop the Prisma-managed `updatedAt`; revive ISO date strings to `Date`. */
function clean(row: Row, drop: string[] = []): Row {
  const src = sanitizeRich(row);
  const out: Row = {};
  for (const [k, v] of Object.entries(src)) {
    if (k === "updatedAt" || drop.includes(k)) continue;
    out[k] = DATE_KEYS.has(k) && typeof v === "string" ? new Date(v) : v;
  }
  return out;
}

/** Copy every bundled rendition into the live uploads dir (skip if present). */
function restoreMediaFiles(): void {
  if (!existsSync(ASSET_SRC)) {
    console.warn(`⚠ No bundled media at ${ASSET_SRC} — skipping file restore.`);
    return;
  }
  mkdirSync(UPLOADS_DIR, { recursive: true });
  let copied = 0;
  for (const name of readdirSync(ASSET_SRC)) {
    const dest = path.join(UPLOADS_DIR, name);
    if (existsSync(dest)) continue;
    copyFileSync(path.join(ASSET_SRC, name), dest);
    copied++;
  }
  console.log(`✔ Media files: ${copied} copied to ${UPLOADS_DIR}`);
}

async function upsertMany(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: { upsert: (args: any) => Promise<unknown> },
  rows: Row[],
  key: string,
  drop: string[] = [],
): Promise<void> {
  for (const row of rows) {
    const data = clean(row, drop);
    await model.upsert({
      where: { [key]: data[key] },
      create: data,
      update: data,
    });
  }
}

async function main() {
  const snap = JSON.parse(readFileSync(SNAPSHOT_FILE, "utf8")) as Snapshot;

  // ── 1. Media (files on disk + rows; referenced by everything below) ──
  restoreMediaFiles();
  await upsertMany(prisma.mediaAsset, snap.mediaAssets, "id", ["createdById"]);
  console.log(`✔ Media assets: ${snap.mediaAssets.length}`);

  // ── 2. Site settings + its children ────────────────────────────────
  await upsertMany(prisma.siteSettings, snap.siteSettings, "id");
  await upsertMany(prisma.phoneNumber, snap.phoneNumbers, "id");
  await upsertMany(prisma.openingHour, snap.openingHours, "id");
  await upsertMany(prisma.socialLink, snap.socialLinks, "id");
  await upsertMany(prisma.cta, snap.ctas, "key");
  console.log("✔ Site settings, phones, hours, socials, CTAs");

  // ── 3. Homepage ───────────────────────────────────────────────────
  await upsertMany(prisma.hero, snap.hero, "id");
  await upsertMany(prisma.backgrounds, snap.backgrounds, "id");
  await upsertMany(prisma.homepageSection, snap.homepageSections, "id");
  await upsertMany(prisma.homepageValue, snap.homepageValues, "id");
  console.log(
    `✔ Hero, backgrounds, ${snap.homepageSections.length} sections, ${snap.homepageValues.length} values`,
  );

  // ── 4. About + reservation ────────────────────────────────────────
  await upsertMany(prisma.aboutPage, snap.aboutPage, "id");
  await upsertMany(prisma.aboutSection, snap.aboutSections, "id");
  await upsertMany(prisma.reservationSettings, snap.reservationSettings, "id");
  console.log(
    `✔ About page (+${snap.aboutSections.length} sections), reservation`,
  );

  // ── 5. Legal pages ───────────────────────────────────────────────
  await upsertMany(prisma.legalPage, snap.legalPages, "slug");
  console.log(`✔ Legal pages: ${snap.legalPages.length}`);

  // ── 6. Seed admin (SUPER_ADMIN) — from env, one-time ─────────────
  const email = process.env.SEED_ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME ?? "Site Admin";
  if (email && password) {
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.adminUser.upsert({
      where: { email },
      update: { name, role: "SUPER_ADMIN", isActive: true },
      create: { email, name, passwordHash, role: "SUPER_ADMIN" },
    });
    console.log(`✔ Admin ready: ${email}`);
  } else {
    console.warn(
      "⚠ SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set — no admin created.",
    );
  }

  console.log("✔ Seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
