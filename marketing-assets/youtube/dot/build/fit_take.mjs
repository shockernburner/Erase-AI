// Places the single-take lines (voice_take.mjs) at the existing timeline's start times, so the rendered picture,
// music and scene timing stay as they are. A line longer than its slot is sped up slightly (at most 1.10x).
//   node fit_take.mjs <takeDir> <fitDir> timeline-film.json timeline-short.json
// Writes <fitDir>/lNN.mp3 and timeline-*-take.json (same starts, new ends) for compose.mjs and captions.mjs.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const [takeDir, fitDir, ...timelines] = process.argv.slice(2);
const here = path.dirname(new URL(import.meta.url).pathname);
fs.mkdirSync(fitDir, { recursive: true });
const dur = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
const GAP = 0.3;  // keep at least this much silence before the next line starts
// the tightest slot each line has in any timeline
const slot = {};
for (const t of timelines) {
  const tl = JSON.parse(fs.readFileSync(path.join(here, t), "utf8"));
  tl.items.forEach((it, i) => {
    const next = i + 1 < tl.items.length ? tl.items[i + 1].start : tl.endCardStart;
    slot[it.id] = Math.min(slot[it.id] ?? Infinity, next - it.start - GAP);
  });
}
const tempo = {};
for (const id of Object.keys(slot)) {
  const src = path.join(takeDir, `${id}.mp3`), out = path.join(fitDir, `${id}.mp3`);
  const d = dur(src);
  tempo[id] = d > slot[id] ? Math.min(1.1, d / slot[id]) : 1;
  if (tempo[id] > 1) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", src, "-af", `atempo=${tempo[id].toFixed(4)}`, "-c:a", "libmp3lame", "-b:a", "128k", out]);
  else fs.copyFileSync(src, out);
  console.log(id, d.toFixed(2) + "s", "slot", slot[id].toFixed(2) + "s", tempo[id] > 1 ? `tempo ${tempo[id].toFixed(3)}` : "");
}
for (const t of timelines) {
  const tl = JSON.parse(fs.readFileSync(path.join(here, t), "utf8"));
  tl.items = tl.items.map((it) => ({ ...it, end: it.start + dur(path.join(fitDir, `${it.id}.mp3`)) }));
  const o = path.join(here, t.replace(".json", "-take.json"));
  fs.writeFileSync(o, JSON.stringify(tl, null, 2));
  console.log("wrote", o);
}
