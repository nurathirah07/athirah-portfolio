// Records Mira's written lines in her voice. Run with:  npm run voice
//
// It reads every line in src/data/assistant.ts, records the ones that have no
// audio yet into public/audio/mira (MP3, with ElevenLabs), removes recordings
// of lines that are no longer used, and writes the list the site reads
// (src/data/mira-audio.json). It needs ELEVENLABS_API_KEY in .env.local, and
// only spends credits on new or changed lines.
//
// Run it again whenever you change Mira's lines or her voice. It also runs by
// itself each time `npm run dev` starts; a problem there is reported but never
// stops the site from starting.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { recordedLines, voice } from "../src/data/assistant.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const folder = join(root, "public", "audio", "mira");
const listFile = join(root, "src", "data", "mira-audio.json");
const AT_ONCE = 2; // lines recorded at the same time (ElevenLabs limits how many run together)

createRequire(import.meta.url)("@next/env").loadEnvConfig(root, true, { info: () => {}, error: console.error });
const key = (process.env.ELEVENLABS_API_KEY ?? "").trim();

// The voice and its settings are part of each file's name, so changing them re-records everything.
const signature = JSON.stringify(voice);
const fileFor = (text) => `${createHash("sha1").update(`${signature}|${text}`).digest("hex").slice(0, 12)}.mp3`;

// How long an MP3 plays, from its frames (each frame says its own length).
const BITRATES = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]; // kbps, MPEG-1 layer III
const RATES = [44100, 48000, 32000];
function mp3Seconds(buffer) {
  let i = 0;
  if (buffer.toString("latin1", 0, 3) === "ID3") i = 10 + ((buffer[6] << 21) | (buffer[7] << 14) | (buffer[8] << 7) | buffer[9]);
  let seconds = 0;
  while (i + 4 <= buffer.length) {
    const frameSync = buffer[i] === 0xff && (buffer[i + 1] & 0xfe) === 0xfa; // MPEG-1 layer III
    const kbps = BITRATES[buffer[i + 2] >> 4];
    const rate = RATES[(buffer[i + 2] >> 2) & 3];
    if (!frameSync || !kbps || !rate) {
      i++;
      continue;
    }
    const padding = (buffer[i + 2] >> 1) & 1;
    i += Math.floor((144000 * kbps) / rate) + padding;
    seconds += 1152 / rate;
  }
  return seconds;
}

async function record(text) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice.voiceId}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ text, model_id: voice.model, voice_settings: voice.settings }),
  });
  if (!res.ok) throw new Error(`ElevenLabs answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return Buffer.from(await res.arrayBuffer());
}

mkdirSync(folder, { recursive: true });
const all = [...new Set(recordedLines)];
const todo = all.filter((text) => !existsSync(join(folder, fileFor(text))));

if (todo.length && !key) {
  console.warn(
    `Mira's voice: ${todo.length} line(s) need recording, but ELEVENLABS_API_KEY isn't in .env.local. ` +
      "Add it and run `npm run voice`. Until then those lines use the browser's own voice.",
  );
  process.exit(0);
}

if (todo.length) console.log(`Recording ${todo.length} line(s) for Mira with ElevenLabs (voice: ${voice.name})…`);
const failed = [];
let next = 0;
async function worker() {
  while (next < todo.length) {
    const text = todo[next++];
    try {
      writeFileSync(join(folder, fileFor(text)), await record(text));
      console.log(`  recorded  ${text}`);
    } catch (error) {
      failed.push(text);
      console.warn(`  failed    ${text}\n            ${error.message}`);
    }
  }
}
await Promise.all(Array.from({ length: AT_ONCE }, worker));

// The list the site reads: every line that has a recording, with its length.
const lines = {};
const keep = new Set();
for (const text of all) {
  const name = fileFor(text);
  const file = join(folder, name);
  if (!existsSync(file)) continue;
  keep.add(name);
  lines[text] = { src: `/audio/mira/${name}`, seconds: Math.round(mp3Seconds(readFileSync(file)) * 100) / 100 };
}

// Remove recordings no longer used (old lines, an older voice), but only once
// every line has its new recording, so a failed run never leaves her silent.
let removed = 0;
if (!failed.length) {
  for (const old of readdirSync(folder)) {
    if (/\.(wav|mp3|bin)$/.test(old) && !keep.has(old)) {
      rmSync(join(folder, old));
      removed++;
    }
  }
}

writeFileSync(listFile, `${JSON.stringify({ voice, lines }, null, 2)}\n`);
const recorded = todo.length - failed.length;
console.log(
  failed.length
    ? `Mira's voice: ${failed.length} line(s) couldn't be recorded (see above); run \`npm run voice\` again.`
    : recorded || removed
      ? `Mira's voice: ${Object.keys(lines).length} lines ready (${recorded} newly recorded, ${removed} old recordings removed).`
      : `Mira's voice: all ${Object.keys(lines).length} lines are recorded.`,
);
