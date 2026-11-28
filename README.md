# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rayarvan77/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rayarvan77/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a bedtime puzzle for an adult who plays to switch off. There is no
score, no timer, no fail state and nothing to win — just one slow puzzle, a
room that grows darker and quieter as you play, and a short breathing cue at
the end. Built for the [Lullock bounty on make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

## How to open it

No install, no network. Serve the `game/` folder with any static server and
open `index.html` in desktop Chrome:

```sh
cd game
python3 -m http.server 8080
# open http://localhost:8080
```

Or, from the repo root:

```sh
node serve.ts
# open http://localhost:8080
```

## How a session goes

1. **Begin.** A moon rises over quiet hills. Press *Begin winding down* and a
   soft synthesized night pad starts — low, warm, and already gentle.
2. **Turn the dial.** A moon dial sits in the middle of the night. Five pieces
   take turns on it — a crescent moon, a little star, a sleepy cloud, a night
   owl, a paper lantern. Drag the dial slowly (or use the arrow keys) until
   each piece settles into its faint ghost outline. The dial never spins fast;
   it eases along behind your hand.
3. **Dim and quiet.** Every piece that settles darkens the scene one step and
   quiets the sound one step. The change is gradual — the room is noticeably
   dimmer and softer by the last piece, never suddenly.
4. **Breathe.** When the fifth piece settles, the puzzle is done and the
   breathing cue begins: three slow breaths, inhale for four seconds, hold
   for four, breathe out for six, following a circle that grows and shrinks.
5. **Goodnight.** The session closes on a dark, still screen. Close the tab
   whenever you like, or begin again, slowly.

Press **M** any time to mute the sound.

## What is inside

- `game/index.html` — the page; one canvas, no external resources.
- `game/src/config.js` — the five pieces, dimming and volume steps, timings.
- `game/src/puzzle.js` — the dial: slow turning, settling, progress.
- `game/src/render.js` — the night sky, hills, dial and piece shapes, all drawn.
- `game/src/audio.js` — the ambient pad and settling chime, synthesized with
  Web Audio. No audio files.
- `game/src/breath.js` — the closing breathing cue.
- `game/src/main.js` — the session flow: title, puzzle, breath, goodnight.
- `main.ts` — the make.fun hand-in program (Node 22, standard library only):
  copies `game/` and `screenshots/` and writes `dossier.json`.
- `screenshots/` — three real renders of the app: the start, the dimmed
  middle of the session, and the breathing cue.

Everything in the app is original: the art is drawn in code, the sounds are
synthesized, and the names are its own. The app makes zero network requests.

## License

MIT — see [LICENSE](LICENSE).
