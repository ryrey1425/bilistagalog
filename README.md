# BilisTagalog

**High-Velocity, Typing-First Tagalog Learning Platform** — engineered to take learners from zero to conversational Tagalog quickly through active recall typing, morphological root/affix decoding, color-coded alignment, spaced repetition, graded exams, and interactive cultural immersion.

100% client-side, offline-first, and keyless out of the box (with optional BYOK Gemini/OpenAI AI Tutor support in Settings).

## Core Features

- **Mahal's Voice Studio (`Turo ni Mahal`):** Let your partner/tutor record real spoken Tagalog phrases + personal explanations straight from their microphone (or upload voice memos `.mp3/.m4a/.wav`). Recorded phrases automatically replace robotic TTS everywhere in the app (with `0.75x Slow / 1.0x Normal`), unlock a playable **Listen to Her Voice Quiz**, and export/import as shareable `.json` Voice Packs!
- **Playful Island Adventure & Mini-Games:** 8 colorful Philippine destination islands, **Tarsi the Tarsier** buddy, **Tap-to-Match Mania**, 60-Second Speed Blitz, Verb Conjugation Gauntlet, and celebratory confetti streaks.
- **5 Tagalog Linguistic Levers:**
  1. **Morphology & Root-Family Engine** (`-um-`, `mag-`, `ma-`, `-in`, `i-`, `-an`, CV reduplication, 4 verb aspects)
  2. **Toggleable Color-Coded Alignment System** (Emerald focus, Sky non-focus, Amber direction, Violet enclitics, Rose linkers/negators)
  3. **Stress & Glottal Stop Toggle** (Learner View with `á / à / â` vs. Native View plain text)
  4. **Register Switcher** (Spoken Street / Natural Contractions vs. Formal Filipino)
  5. **8-Module 80/20 Fast-Track Curriculum** (complete with deep "Why Tagalog Works This Way" linguistic explanations)
- **Typing-First Drill & Adaptive SRS Engine:** Keyboard-first (`Enter`, `R`, `H`, `1-4`), accent/VSO/contraction-tolerant smart grader with character diffs, targeted linguistic mistake diagnostics, and Leech tracking.
- **Exam & Assessment Center:** 15-question Placement Diagnostic, 8 Module Mastery Exams, Fluency Mock Exam, 60-Second Speed Blitz, Verb Conjugation Gauntlet, 5-axis diagnostic reports, and 1-click SRS remediation.
- **Universal Dictionary (`Cmd/Ctrl + K`):** 980 curated offline Tagalog entries, automatic inflected-verb affix stripping, Root Word Family Trees, optional online Wiktionary enrichment, 5 external dictionary launchers, and click-any-word popovers across the entire app.
- **Personal Study Notes (`Alt + N` Scratchpad + Full Notebook):** Take rich notes beside any lesson, save deep-dive linguistic explanations or clicked words with 1 click, and inspect Tagalog phrases inline with interactive color-coding.
- **Interactive Sandboxes:** 49-root **Affix Lab** + 6 branching Filipino **Roleplay Scenarios** (Guided Choice & Free-Type modes).
- **Local Persistence:** Dexie IndexedDB storage with full JSON Backup Export & Import (including SRS cards, exam reports, custom dictionary words, and Study Notes).

## Local Development

```bash
npm install && npm run dev
```

To type-check and build for production:

```bash
npx tsc --noEmit
npm run build
```

## Deploy to GitHub Pages (3 Steps)

This repository is pre-configured with `base: './'`, hash-based routing (`#/dashboard`), and `.github/workflows/deploy.yml`.

1. **Push to GitHub:** Push this repository to the `main` branch of your GitHub repo.
2. **Enable GitHub Pages via Actions:** In your repository, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. **Wait for the workflow:** The `Deploy BilisTagalog to GitHub Pages` workflow runs automatically on every push to `main` and publishes your live site at `https://<username>.github.io/<repo>/`.
