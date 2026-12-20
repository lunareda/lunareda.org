// Copies the video tutorial playlist into the site before a build: titles from the
// playlist's public feed into src/data/videos.json, and each thumbnail into
// public/videos/, so the Learn page shows them without loading anything from another
// host. It never fails the build: with no network, an empty playlist or a bad feed it
// writes an empty list and the page shows a plain link to the playlist instead.
// Run with `npm run videos` (the build, check and dev scripts run it first).
import { mkdirSync, writeFileSync, readdirSync, rmSync } from "node:fs";

import { PLAYLIST_ID } from "../src/lib/playlist.mjs";

const FEED = `https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST_ID}`;
const DATA = new URL("../src/data/videos.json", import.meta.url);
const THUMBS = new URL("../public/videos/", import.meta.url);
const MAX_VIDEOS = 24;
const MAX_THUMB_BYTES = 512 * 1024;
const TIMEOUT_MS = 15_000;

const decode = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");

async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}

async function main() {
  mkdirSync(new URL("../src/data/", import.meta.url), { recursive: true });
  rmSync(THUMBS, { recursive: true, force: true });
  mkdirSync(THUMBS, { recursive: true });

  let videos = [];
  try {
    const xml = await (await get(FEED)).text();
    const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]);
    for (const entry of entries.slice(0, MAX_VIDEOS)) {
      const id = entry.match(/<yt:videoId>([A-Za-z0-9_-]{11})<\/yt:videoId>/)?.[1];
      const title = entry.match(/<title>([^<]*)<\/title>/)?.[1];
      const thumb = entry.match(/<media:thumbnail url="(https:\/\/[a-z0-9.]*ytimg\.com\/[^"]+)"/)?.[1];
      if (!id || !title || !thumb) continue;
      try {
        const bytes = Buffer.from(await (await get(thumb)).arrayBuffer());
        if (bytes.length === 0 || bytes.length > MAX_THUMB_BYTES) continue;
        writeFileSync(new URL(`${id}.jpg`, THUMBS), bytes);
        videos.push({ id, title: decode(title).trim() });
      } catch (err) {
        console.warn(`videos: skipped ${id}: ${err.message}`);
      }
    }
  } catch (err) {
    console.warn(`videos: playlist not read (${err.message}); the Learn page links to it instead`);
    videos = [];
  }
  writeFileSync(DATA, JSON.stringify(videos, null, 2) + "\n");
  console.log(`videos: ${videos.length} in the playlist (${readdirSync(THUMBS).length} thumbnails)`);
}

main().catch((err) => {
  // Never fail the build over videos.
  console.warn(`videos: ${err.message}`);
  try {
    writeFileSync(DATA, "[]\n");
  } catch {}
});
