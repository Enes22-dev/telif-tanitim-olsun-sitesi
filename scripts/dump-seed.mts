/**
 * Capture the current content database + referenced media files as the shipped
 * defaults. Writes `prisma/seed-data/snapshot.json` and copies every referenced
 * upload rendition into `prisma/seed-data/uploads/`. Commit the result.
 *
 *   npx tsx scripts/dump-seed.mts
 *
 * Operational tables (admin_users, audit_logs, login_attempts) are never
 * captured. `npm run db:seed` replays what this produces.
 */
import { Pool } from "pg";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "dotenv/config";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const OUT_DIR = path.join(ROOT, "prisma", "seed-data");
const ASSET_OUT = path.join(OUT_DIR, "uploads");
const UPLOADS_DIR =
  process.env.UPLOADS_DIR || path.join(ROOT, "uploads");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const q = async (sql: string) => (await pool.query(sql)).rows;

const snapshot = {
  siteSettings: await q("select * from site_settings"),
  phoneNumbers: await q('select * from phone_numbers order by "order"'),
  openingHours: await q('select * from opening_hours order by "order"'),
  socialLinks: await q('select * from social_links order by "order"'),
  ctas: await q('select * from ctas order by "order"'),
  hero: await q("select * from hero"),
  backgrounds: await q("select * from backgrounds"),
  homepageSections: await q('select * from homepage_sections order by "order"'),
  homepageValues: await q('select * from homepage_values order by "order"'),
  aboutPage: await q("select * from about_page"),
  aboutSections: await q('select * from about_sections order by "order"'),
  reservationSettings: await q("select * from reservation_settings"),
  legalPages: await q("select * from legal_pages order by slug"),
  mediaAssets: await q('select * from media_assets order by "createdAt"'),
};

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(
  path.join(OUT_DIR, "snapshot.json"),
  JSON.stringify(snapshot, null, 2) + "\n",
);

// Re-bundle exactly the files the media rows reference.
rmSync(ASSET_OUT, { recursive: true, force: true });
mkdirSync(ASSET_OUT, { recursive: true });
let copied = 0;
const missing: string[] = [];
for (const m of snapshot.mediaAssets as { storageKey: string; variants: Record<string, string> | null }[]) {
  const files = new Set([m.storageKey, ...Object.values(m.variants ?? {})]);
  for (const f of files) {
    const base = path.basename(f);
    const src = path.join(UPLOADS_DIR, base);
    if (existsSync(src)) {
      copyFileSync(src, path.join(ASSET_OUT, base));
      copied++;
    } else {
      missing.push(base);
    }
  }
}

for (const [k, v] of Object.entries(snapshot)) {
  console.log(`${k}: ${(v as unknown[]).length}`);
}
console.log(`\nmedia files bundled: ${copied}`);
if (missing.length) {
  console.warn(`⚠ missing on disk (${missing.length}):`);
  for (const f of missing) console.warn(`  ${f}`);
}
const stray = readdirSync(ASSET_OUT).length;
console.log(`prisma/seed-data/uploads now holds ${stray} files`);

await pool.end();
