import "server-only";
import { execFile } from "node:child_process";
import { stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import ffmpegStatic from "ffmpeg-static";

const run = promisify(execFile);

/** Resolve an ffmpeg binary: system PATH first, then the bundled static one. */
function ffmpegPath(): string {
  return process.env.FFMPEG_PATH || ffmpegStatic || "ffmpeg";
}

export type VideoRenditions = {
  /** Web-optimised mp4 (h264/aac, +faststart) — plays before fully downloaded. */
  optimized: string;
  /** Poster frame grabbed ~1s in. */
  poster: string;
  durationSeconds: number | null;
  width: number | null;
  height: number | null;
};

/**
 * Transcode an uploaded video to a streaming-friendly mp4 and grab a poster
 * frame. `+faststart` moves the moov atom to the front so playback starts
 * immediately; the video is capped at 1920px wide. Returns `null` (keep the
 * original) if ffmpeg is unavailable or the encode fails.
 */
export async function transcodeVideo(
  absInput: string,
  outDir: string,
  stem: string,
): Promise<VideoRenditions | null> {
  const bin = ffmpegPath();
  const optimizedKey = `${stem}.opt.mp4`;
  const posterKey = `${stem}.poster.jpg`;
  const optimizedAbs = path.join(outDir, optimizedKey);
  const posterAbs = path.join(outDir, posterKey);

  try {
    await run(
      bin,
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        absInput,
        "-vf",
        "scale='min(1920,iw)':-2",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "26",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-ac",
        "2",
        optimizedAbs,
      ],
      { timeout: 10 * 60_000, maxBuffer: 1 << 24 },
    );

    await run(
      bin,
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-ss",
        "1",
        "-i",
        optimizedAbs,
        "-frames:v",
        "1",
        "-vf",
        "scale='min(1920,iw)':-2",
        posterAbs,
      ],
      { timeout: 60_000, maxBuffer: 1 << 24 },
    );

    // Probe the encoded file for metadata (best-effort).
    let durationSeconds: number | null = null;
    let width: number | null = null;
    let height: number | null = null;
    try {
      const { stderr } = await run(
        bin,
        ["-hide_banner", "-i", optimizedAbs],
        { timeout: 30_000 },
      ).catch((e: { stderr?: string }) => ({ stderr: e.stderr ?? "" }));
      const dur = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
      if (dur)
        durationSeconds =
          +dur[1]! * 3600 + +dur[2]! * 60 + Math.round(+dur[3]!);
      const dim = stderr.match(/,\s*(\d{2,5})x(\d{2,5})[\s,]/);
      if (dim) {
        width = +dim[1]!;
        height = +dim[2]!;
      }
    } catch {
      /* metadata is optional */
    }

    await stat(optimizedAbs); // throws if the encode produced nothing
    return {
      optimized: optimizedKey,
      poster: posterKey,
      durationSeconds,
      width,
      height,
    };
  } catch (err) {
    console.error("[media] video transcode failed, keeping original", err);
    return null;
  }
}
