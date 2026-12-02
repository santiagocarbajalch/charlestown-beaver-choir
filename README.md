# Charlestown Beaver Choir

An interactive, zero-dependency Web Audio virtual singing beaver quartet harmonizer and custom chord progression builder — all in a single self-contained HTML file.

## Features

- **4-Voice Formant Vocal Synthesizer:** Independent Bass (*Barnaby*), Baritone (*Bramble*), Alto (*Maple*), and Soprano (*Pip*) voices built with Web Audio API oscillators, breath noise, per-voice vibrato, 3-bandpass vowel formant morphing (`Oo ↔ Oh ↔ Ah ↔ Eh ↔ Ee`), optional **Beaver Timbre** formant shift, stereo panning, procedural convolution reverb (*Cozy Lodge*, *Timber Hall*, *Dry Studio*), and master limiter.
- **Drag-to-Sing Live Harmonizer:** Grab any beaver and drag vertically for scale-locked pitch and horizontally for vowel morphing; the remaining three beavers automatically voice-lead into 4-part harmony.
- **Custom Chord Progression Builder:** Build, audition, reorder, and loop custom progressions using **Major, Minor, Diminished (`dim`), Augmented (`aug`)**, plus `maj7`, `m7`, `7`, `dim7`, and `sus4` chords with smooth 4-part voice-leading, per-chord duration & vowel, and 3 starter templates (*Dim Passing*, *Aug Lift*, *Dramatic Minor*).
- **Built-In Demo Performances & Chord Pads:** Includes *Barbershop Dam*, *Lodge Lullaby*, *Bach-ver Chorale*, and *Timber Gospel* plus 6 instant 4-part chord swell pads and per-beaver **Solo (`S`) / Mute (`M`)**.
- **DAW-Ready Recording & Export:** Record any live performance, demo, or custom chord progression and export directly to **16-bit stereo `.wav`** or **4-track SMF Type 1 `.mid`**.

## Quick Start

No build step or dependencies required — just open `index.html` in any modern browser (Chrome, Safari, Firefox, Edge):

```bash
open index.html
```

## Controls

- **Drag any beaver:** Up/down = pitch (snapped to active Key & Scale), left/right = vowel (`Oo` → `Ee`).
- **Keyboard:** Hold `A`–`K` to sing scale degrees; press `1`–`5` to switch vowels (`Oo`–`Ee`).
- **Progression Builder:** Pick Root, Quality (`Major`, `Minor`, `Diminished`, `Augmented`, `maj7`, `m7`, `7`, `dim7`, `sus4`), Beats, and Vowel → **Audition** or **+ Add Chord** → **▶ Play Progression**.

## Verification

Run the zero-dependency Node test suite (validates inline JS syntax, 4-part harmony ranges, all 108 custom chord voicings, vowel interpolation, and WAV/MIDI binary encoders):

```bash
node tests/verify.mjs
```

## License

MIT
