// Generates Dot's whole narration as ONE continuous take (consistent voice across lines), then cuts it into the
// 12 lines using ElevenLabs' character timestamps. Replaces the per-line generation in voice.mjs, whose separate
// requests made the voice jump between lines (viewer feedback, r/cybersecurity, 2026-11-30).
// Usage: node voice_take.mjs <voiceId> <outDir>      (key injected by the session proxy, or ELEVENLABS_API_KEY)
//   env LINES=lines-take.json STABILITY=0.5
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const [voiceId, outDir] = process.argv.slice(2);
const here = path.dirname(new URL(import.meta.url).pathname);
const lines = JSON.parse(fs.readFileSync(path.join(here, process.env.LINES || "lines-take.json"), "utf8"));
fs.mkdirSync(outDir, { recursive: true });

// one input text; remember where each line's spoken words sit in it
let text = "";
const spans = {};
for (const [id, t] of Object.entries(lines)) {
  if (text) text += "\n\n";
  const spoken = t.replace(/\[[^\]]*\]\s*/g, "");
  const at = text.length + t.indexOf(spoken.slice(0, 8));
  text += t;
  spans[id] = [at, text.length];
}
const key = process.env.ELEVENLABS_API_KEY ? ["-H", `xi-api-key: ${process.env.ELEVENLABS_API_KEY}`] : [];
const body = JSON.stringify({ text, model_id: "eleven_v3", voice_settings: { stability: Number(process.env.STABILITY || 0.5) } });
const jsonOut = path.join(outDir, "take.json");
const code = execFileSync("curl", ["-sS", "-m", "300", "-X", "POST",
  `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`,
  "-H", "Content-Type: application/json", ...key, "-d", body, "-o", jsonOut, "-w", "%{http_code}"]).toString();
if (code !== "200") throw new Error(`HTTP ${code} ${fs.readFileSync(jsonOut, "utf8").slice(0, 300)}`);
const res = JSON.parse(fs.readFileSync(jsonOut, "utf8"));
const take = path.join(outDir, "take.mp3");
fs.writeFileSync(take, Buffer.from(res.audio_base64, "base64"));
const al = res.normalized_alignment && res.normalized_alignment.characters.length === text.length ? res.normalized_alignment : res.alignment;
if (al.characters.length !== text.length) throw new Error(`alignment has ${al.characters.length} chars, text has ${text.length}`);

// cut each line: from its first spoken character to its last, with a little air, never into the next line
const ids = Object.keys(spans);
const cuts = ids.map((id) => {
  const [a, b] = spans[id];
  let s = Infinity, e = 0;
  for (let i = a; i < b; i++) {
    if (/\s/.test(al.characters[i])) continue;
    s = Math.min(s, al.character_start_times_seconds[i]);
    e = Math.max(e, al.character_end_times_seconds[i]);
  }
  return { id, s, e };
});
cuts.forEach((c, i) => {
  const prevEnd = i ? cuts[i - 1].e : 0, nextStart = i + 1 < cuts.length ? cuts[i + 1].s : c.e + 1;
  const s = Math.max(prevEnd + 0.02, c.s - 0.08), e = Math.min(nextStart - 0.02, c.e + 0.25);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", take, "-ss", s.toFixed(3), "-to", e.toFixed(3),
    "-af", "afade=t=in:d=0.03,areverse,afade=t=in:d=0.08,areverse", "-c:a", "libmp3lame", "-b:a", "128k", path.join(outDir, `${c.id}.mp3`)]);
  console.log(c.id, (e - s).toFixed(2) + "s");
});
fs.writeFileSync(path.join(outDir, "cuts.json"), JSON.stringify(cuts, null, 1));
console.log("wrote", take, "and", cuts.length, "lines");
