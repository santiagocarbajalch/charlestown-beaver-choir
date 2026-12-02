import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const match = html.match(/<script>([\s\S]*?)<\/script>/);
if (!match) throw new Error('No inline <script> block found in index.html');
const js = match[1];

// 1. Syntax validation
new vm.Script(js, { filename: 'index.inline.js' });
console.log('PASS: inline JS syntax valid');

// 2. Load pure theory + encoder sections in isolated VM context
const pureCode =
  js.split('// 3. WEB AUDIO FORMANT VOCAL SYNTHESIZER')[0].replace(/^\s*\(\(\)\s*=>\s*\{/, '') +
  '\nmodule.exports = { midiToFreq, midiToName, getScaleNotes, snapToScale, harmonizeQuartet, interpolateVowel, CHORD_QUALITIES, formatChordSymbol, voiceChord4Part, buildMidiFile, encodeWav16Stereo, VOICES_META };';

const mod = { exports: {} };
vm.runInNewContext(pureCode, {
  module: mod,
  Math,
  Set,
  Array,
  Uint8Array,
  ArrayBuffer,
  DataView,
  Float32Array,
});
const api = mod.exports;

// 3. Basic pitch conversion
if (Math.abs(api.midiToFreq(69) - 440) > 1e-6) throw new Error('A4 frequency mismatch');
if (api.midiToName(60) !== 'C4') throw new Error('C4 name mismatch');

// 4. 4-part real-time harmony engine across all 5 scales x 4 lead voices
for (const scale of ['major', 'minor', 'dorian', 'gospel', 'barbershop']) {
  for (let lead = 0; lead < 4; lead++) {
    const [lo, hi] = api.VOICES_META[lead].range;
    const res = api.harmonizeQuartet(lead, Math.round((lo + hi) / 2), 5, scale, [41, 53, 57, 65]);
    if (res.notes.length !== 4) throw new Error(`Expected 4 notes for ${scale}`);
    for (let i = 0; i < 4; i++) {
      const [rLo, rHi] = api.VOICES_META[i].range;
      if (res.notes[i] < rLo || res.notes[i] > rHi) {
        throw new Error(`Voice ${i} out of range: ${res.notes[i]} not in [${rLo}, ${rHi}]`);
      }
    }
  }
}
console.log('PASS: 4-part harmony engine verified across all 5 scales');

// 5. All 108 custom chord voicings (12 roots x 9 qualities: maj/min/dim/aug/7th/sus4)
let checked = 0;
let prev = [41, 53, 57, 65];
for (let root = 0; root < 12; root++) {
  for (const [qual, def] of Object.entries(api.CHORD_QUALITIES)) {
    const notes = api.voiceChord4Part(root, qual, prev);
    if (notes.length !== 4) throw new Error(`Expected 4 notes for ${root} ${qual}`);
    if (notes[0] % 12 !== root) throw new Error(`Bass not on root for ${root} ${qual}: ${notes[0]}`);
    for (let i = 0; i < 4; i++) {
      const [lo, hi] = api.VOICES_META[i].range;
      if (notes[i] < lo || notes[i] > hi) throw new Error(`Voice ${i} out of range: ${notes[i]}`);
    }
    const pcs = new Set(notes.map((n) => n % 12));
    for (const iv of def.intervals) {
      const req = (root + iv) % 12;
      if (!pcs.has(req)) throw new Error(`Missing interval ${iv} in ${api.formatChordSymbol(root, qual)}`);
    }
    prev = notes;
    checked++;
  }
}
console.log(`PASS: verified all ${checked} custom chord voicings (12 roots x 9 qualities)`);

// 6. Vowel formant interpolation
const vAh = api.interpolateVowel(0.5);
if (vAh.name !== 'Ah' || vAh.f[0] !== 730) throw new Error('Vowel Ah mismatch');
console.log('PASS: vowel formant interpolation verified');

// 7. MIDI SMF Type 1 & 16-bit WAV binary encoders
const mid = api.buildMidiFile(
  [
    { time: 0.0, voice: 0, type: 'on', midi: 41, vel: 96 },
    { time: 0.5, voice: 0, type: 'off', midi: 41 },
    { time: 0.0, voice: 3, type: 'on', midi: 65, vel: 96 },
    { time: 0.5, voice: 3, type: 'off', midi: 65 },
  ],
  104
);
const midStr = Buffer.from(mid).toString('latin1');
if (!midStr.startsWith('MThd') || (midStr.match(/MTrk/g) || []).length !== 4) {
  throw new Error('MIDI SMF Type 1 header/track check failed');
}
console.log(`PASS: MIDI SMF Type 1 encoder verified (${mid.length} bytes, 4 tracks)`);

const wav = api.encodeWav16Stereo([new Float32Array([0, 0.5, -0.5])], [new Float32Array([0, -0.5, 0.5])], 44100);
if (wav.length !== 44 + 3 * 4 || Buffer.from(wav.slice(0, 4)).toString('ascii') !== 'RIFF') {
  throw new Error('WAV header/size check failed');
}
console.log(`PASS: 16-bit stereo WAV encoder verified (${wav.length} bytes)`);
