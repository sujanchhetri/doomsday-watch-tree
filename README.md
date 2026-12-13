<div align="center">

# 🟢 Road to Avengers: Doomsday

**Watch-order tree for the 15 titles to see before *Avengers: Doomsday***

[![Live Demo](https://img.shields.io/badge/Live_Demo-View_Site-3dff8a?style=for-the-badge&logo=githubpages&logoColor=black)](https://sujanchhetri.github.io/doomsday-watch-tree/)
&nbsp;
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Rust](https://img.shields.io/badge/Rust-builder-CE422B?style=for-the-badge&logo=rust&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)

![Release](https://img.shields.io/badge/In_cinemas-17_Dec_2026_(AU)_·_18_Dec_worldwide-ff4d5e?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)
[![Repo views](https://hits.sh/github.com/sujanchhetri/doomsday-watch-tree.svg?label=repo%20views&color=3dff8a&labelColor=0f141c&style=flat-square)](https://hits.sh/github.com/sujanchhetri/doomsday-watch-tree/)
[![Build check](https://github.com/sujanchhetri/doomsday-watch-tree/actions/workflows/check.yml/badge.svg)](https://github.com/sujanchhetri/doomsday-watch-tree/actions/workflows/check.yml)

<br>

<img src="assets/preview-desktop.png" alt="Desktop preview of the Road to Doomsday watch tree" width="100%">

</div>

---

## ✨ About

*Avengers: Doomsday* pulls threads from 25 years of films. This one-page guide takes the **15 titles on Disney+'s official prep list** and arranges them as a tree. The tree has five story branches, so you can see *why* each one matters, not only the order to watch them in.

## 🌳 The tree

| Branch | Titles (release-order #) |
|---|---|
| 🔴 **The Infinity Saga** | #3 Captain America: The First Avenger · #4 The Avengers · #5 Infinity War · #6 Endgame |
| 🟣 **Multiverse & TVA** | #7 Loki S1–2 · #9 Spider-Man: No Way Home · #10 Doctor Strange in the Multiverse of Madness |
| 🟡 **The Mutants** | #1 X-Men · #2 X2 · #12 Deadpool & Wolverine |
| 🔵 **The New Guard** | #8 Shang-Chi · #11 Wakanda Forever · #13 Brave New World · #14 Thunderbolts* |
| 🔷 **First Family** | #15 The Fantastic Four: First Steps |

> **Short on time?** Watch only the titles tagged **MUST** (shown in red).

## 🚀 Features

- 🌲 **Connected tree layout.** Five branches with glowing connectors.
- ✅ **Tap to mark watched.** Cards strike through, and a progress counter updates. Both run in **pure CSS**: hidden checkboxes plus CSS counters.
- 🏷️ **Must / Recommended tags** and release-order numbers on every card.
- 📱 **Responsive.** Horizontal tree on desktop, vertical tree on mobile.
- 🎬 **Animated.** Cascading entrance, energy connectors, a glitching title and card hover effects, all in CSS. Motion switches off for users who turn on "reduce motion".
- 🦀 **Data-driven, built with Rust.** Every title lives in one TOML file. A small Rust program checks it and generates the page.
- 👁️ **Visitor counter.** A live count in the footer from [hits.sh](https://hits.sh), served as a plain image. The README has its own **repo views** badge, so README visits don't inflate the site count.
- ⏳ **Live countdown** to release day, with flip-style digits. It switches to "Now in cinemas" on the day.
- ✨ **Energy field.** Green particles drift up the page, link up and scatter away from your cursor (canvas, TypeScript).
- 🎉 **Confetti on every tick**, and a full-screen celebration with a toast when all 15 are done.
- 🧲 **3D tilt.** Cards lean towards your cursor with a moving glow (mouse and trackpad only).
- 📊 **Progress meter** that fills as you tick, plus a "Clear my ticks" button.
- 💾 **Remembers your progress.** Ticks are saved in your browser (localStorage), so they're still there when you come back. Nothing is sent anywhere.
- ♿ **Respects "reduce motion".** Particles, confetti, tilt and CSS animation all switch off.
- ⚡ **Zero runtime dependencies.** Static HTML plus a few small compiled TypeScript modules.

<div align="center">
<img src="assets/preview-mobile.png" alt="Mobile preview" width="280">
</div>

## 🦀 How it works

```
data/titles.toml  ──┐
                    ├──►  cargo run --release  ──►  index.html
templates/page.html ┘
```

The Rust builder (`src/main.rs`):

1. reads **`data/titles.toml`**, the only file you edit;
2. **validates** it: unique release numbers that run 1 to N with no gaps, valid hex accent colours, and no empty branches;
3. **escapes** every value and renders the branches into the template;
4. fills in the total count (`/ 15`) and the staggered animation timings automatically;
5. writes **`index.html`**, which GitHub Pages serves as-is.

### ➕ Add or edit a title

```toml
[[branch.title]]
num = 16
title = "Some New Film"
year = "2026"
kind = "Film"
priority = "must"   # or "rec"
why = "One line on why it matters."
```

Then rebuild:

```bash
cargo run --release            # ✓ Built index.html: 5 branches, 16 titles
```

Mistakes get a clear message instead of a broken page:

```
✗ data/titles.toml needs fixing:
  • number 3 is used more than once ("Some New Film")
```

Need a whole new branch? Add a `[[branch]]` block with `name`, `tagline` and `accent`.

## 🟦 TypeScript

Everything interactive is written in TypeScript (strict mode) in `ts/`, and compiled to plain ES modules in `assets/js/`:

| Module | What it does |
|---|---|
| `main.ts` | Entry point: starts everything |
| `tracker.ts` | Saves ticks, fills the meter, triggers the celebration |
| `countdown.ts` | Live release countdown with flip digits |
| `particles.ts` | Canvas energy field that reacts to the pointer |
| `confetti.ts` | Burst and full-screen confetti on an overlay canvas |
| `interactions.ts` | 3D card tilt and scroll reveals |
| `motion.ts` | Shared helpers (reduced motion, canvas sizing) |

```bash
npm install
npm run build      # compile ts/ → assets/js/
npm run watch      # recompile on save
```

The compiled JS is committed so GitHub Pages can serve it with no build step. CI checks it's up to date.

## 🛠️ Run it locally

```bash
git clone https://github.com/sujanchhetri/doomsday-watch-tree.git
cd doomsday-watch-tree
npm install && npm run build   # TypeScript → assets/js
cargo run --release            # data → index.html (needs Rust: https://rustup.rs)
python3 -m http.server 8000    # then open http://localhost:8000
```

Use a local server rather than double-clicking `index.html`: browsers don't load JavaScript modules from `file://`.

## 🌐 Deploy your own

1. Fork this repo.
2. Open **Settings → Pages**, then choose **Deploy from a branch** → `main` / `/ (root)`.
3. Your copy goes live at `https://<your-username>.github.io/doomsday-watch-tree/`.

## 📁 Structure

```
doomsday-watch-tree/
├── data/
│   └── titles.toml          # ✏️  the watch list (edit this)
├── templates/
│   └── page.html            # page layout, styles and animations
├── src/
│   └── main.rs              # 🦀 Rust builder + validator
├── Cargo.toml
├── ts/                      # 🟦 TypeScript source (effects, tracker, countdown)
├── assets/js/               # compiled JavaScript (served by Pages)
├── package.json, tsconfig.json
├── index.html               # generated output (served by Pages)
├── .github/workflows/
│   └── check.yml            # CI: type-checks TS, then fails if JS or index.html is out of date
├── assets/                  # README screenshots
├── LICENSE
└── README.md
```

## ⚖️ Disclaimer

This is a fan-made guide and isn't affiliated with or endorsed by Marvel Studios or Disney. Film titles are used only to identify them. The site uses no logos, posters or official artwork.

---

<div align="center">

Built by **[Sujan Chhetri](https://github.com/sujanchhetri)** · [Najus Digital](https://najusdigital.com)

⭐ Star the repo if it helped you prep for Doomsday!

</div>
