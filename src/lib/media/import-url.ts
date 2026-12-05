import "server-only";
import http from "node:http";
import https from "node:https";
import { lookup as dnsLookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { LookupAddress } from "node:dns";

const MAX_BYTES = 200 * 1024 * 1024; // matches the video upload cap
const FETCH_TIMEOUT_MS = 30_000;

/** Unwrap an IPv4-mapped / -compatible IPv6 address to its dotted-quad form. */
function unwrapIpv4(ip: string): string {
  const m = /^::(?:ffff:)?(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/i.exec(ip);
  return m ? m[1]! : ip;
}

function isBlockedIp(rawIp: string): boolean {
  const ip = unwrapIpv4(rawIp);
  const v = isIP(ip);
  if (v === 4) {
    const [a, b] = ip.split(".").map(Number) as [number, number];
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) || // CGNAT 100.64/10
      (a === 169 && b === 254) || // link-local
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) || // 192.0.0.0/24, 192.0.2.0/24
      (a === 198 && (b === 18 || b === 19)) || // benchmarking
      a >= 224 // multicast / reserved
    );
  }
  if (v === 6) {
    const lower = ip.toLowerCase();
    return (
      lower === "::1" ||
      lower === "::" ||
      lower.startsWith("fe80") || // link-local
      lower.startsWith("fc") ||
      lower.startsWith("fd") || // unique local
      lower.startsWith("ff") || // multicast
      lower.startsWith("::ffff:") || // IPv4-mapped that wasn't dotted
      lower.startsWith("2001:db8") // documentation
    );
  }
  return true;
}

export type FetchedMedia = {
  bytes: ArrayBuffer;
  contentType: string;
  filename: string;
};

/**
 * Fetch a remote media URL with SSRF protection:
 *   - http/https only, no redirects (a redirect could point at a private host);
 *   - the host is resolved once, every A/AAAA record is checked against the
 *     private/loopback/link-local denylist, and the connection is *pinned* to
 *     those validated IPs so DNS rebinding between the check and the connect
 *     cannot swing it to a private address;
 *   - size and time are capped.
 */
export async function fetchRemoteMedia(rawUrl: string): Promise<FetchedMedia> {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    throw new Error("Geçerli bir adres girin.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Yalnızca http(s) adresleri desteklenir.");
  }

  const host = url.hostname.replace(/^\[|\]$/g, "");
  let pinned: LookupAddress[];

  const literal = isIP(host);
  if (literal) {
    if (isBlockedIp(host)) throw new Error("Bu adres güvenlik nedeniyle engellendi.");
    pinned = [{ address: host, family: literal }];
  } else {
    if (host.toLowerCase() === "localhost")
      throw new Error("Bu adres güvenlik nedeniyle engellendi.");
    const records = await dnsLookup(host, { all: true }).catch(
      () => [] as LookupAddress[],
    );
    if (records.length === 0) throw new Error("Adres çözümlenemedi.");
    if (records.some((r) => isBlockedIp(r.address)))
      throw new Error("Bu adres güvenlik nedeniyle engellendi.");
    pinned = records;
  }

  const mod = url.protocol === "https:" ? https : http;

  return new Promise<FetchedMedia>((resolve, reject) => {
    const req = mod.request(
      url,
      {
        method: "GET",
        // Connect only to the IPs we validated above.
        lookup: (_hostname, _opts, cb) => {
          const first = pinned[0]!;
          cb(null, first.address, first.family);
        },
        headers: { "user-agent": "(Telif)-Tanıtım-Olsun-Sitesi-MediaImport/1.0" },
        timeout: FETCH_TIMEOUT_MS,
      },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400) {
          res.resume();
          reject(new Error("Yönlendirmeler güvenlik nedeniyle takip edilmez."));
          return;
        }
        if (status < 200 || status >= 300) {
          res.resume();
          reject(new Error(`Dosya indirilemedi (HTTP ${status}).`));
          return;
        }

        const declared = Number(res.headers["content-length"] ?? "0");
        if (declared && declared > MAX_BYTES) {
          res.destroy();
          reject(new Error("Dosya çok büyük."));
          return;
        }

        const chunks: Buffer[] = [];
        let total = 0;
        res.on("data", (c: Buffer) => {
          total += c.length;
          if (total > MAX_BYTES) {
            res.destroy();
            reject(new Error("Dosya çok büyük."));
            return;
          }
          chunks.push(c);
        });
        res.on("end", () => {
          if (total === 0) {
            reject(new Error("Dosya boş."));
            return;
          }
          const buf = Buffer.concat(chunks);
          const contentType = String(res.headers["content-type"] ?? "")
            .split(";")[0]!
            .trim()
            .toLowerCase();
          const filename =
            decodeURIComponent(
              url.pathname.split("/").filter(Boolean).pop() ?? "",
            ) || "içe-aktarılan";
          resolve({
            bytes: buf.buffer.slice(
              buf.byteOffset,
              buf.byteOffset + buf.byteLength,
            ),
            contentType,
            filename,
          });
        });
        res.on("error", () => reject(new Error("Dosya indirilemedi.")));
      },
    );

    req.on("timeout", () => req.destroy(new Error("Zaman aşımı.")));
    req.on("error", (err) =>
      reject(
        err instanceof Error && err.message === "Zaman aşımı."
          ? err
          : new Error("Dosya indirilemedi."),
      ),
    );
    req.end();
  });
}
