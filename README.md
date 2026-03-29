<div align="center">

<img src="https://raw.githubusercontent.com/docker-library/docs/c350af05d3fac7b5c3f6327ac82fe4d990d8729c/docker/logo.png" height="80" alt="Docker Logo" />

# 🐳 Dockerfile Reference

**The interactive Dockerfile cheatsheet you always wished existed.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Built%20with-Next.js-black?logo=next.js)](https://nextjs.org)
[![Open Source](https://img.shields.io/badge/Open%20Source-❤️-red)](https://github.com)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Stars](https://img.shields.io/github/stars/iAkashPattnaik/docker_hub?style=social)](https://github.com/iAkashPattnaik/docker_hub)

[**Live Demo →**](https://dockerfile-reference.dev) &nbsp;|&nbsp; [Report Bug](https://github.com/iAkashPattnaik/docker_hub/issues) &nbsp;|&nbsp; [Request Feature](https://github.com/iAkashPattnaik/docker_hub/issues)

<br />

![App Screenshot](assets/image.png)

</div>

---

## 📋 Table of Contents

- [The Problem](#-the-problem)
- [The Solution](#-the-solution)
- [Features](#-features)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Data Schema](#-data-schema)
- [Contributing](#-contributing)
- [Roadmap](#-roadmap)
- [License](#-license)

---

## 😤 The Problem

If you've written Dockerfiles for any length of time, you know the drill.

You sit down to write a `COPY` instruction and suddenly you can't remember - is it `--chown` or `--owner`? Does `HEALTHCHECK` use `--period` or `--interval`? What's the difference between the exec form and shell form of `CMD` again? And what the hell does `ONBUILD` actually do?

So you stop what you're doing, open a new browser tab, type _"dockerfile HEALTHCHECK options"_ into Google, wade through three Stack Overflow answers, a Medium article from 2018, and finally land on the official Docker docs - which are thorough but not exactly optimized for a developer who just needs a quick answer and wants to keep moving.

**This was my workflow for years.**

Every. Single. Time. I'd context-switch out of my editor, lose my train of thought, spend 3–5 minutes hunting for the answer I needed, then try to remember where I was. Over hundreds of Dockerfiles across dozens of projects, that's hours of accumulated friction. Not catastrophic - but deeply, persistently annoying.

The worst part? The information I needed was always the same information. The same 18 instructions. The same flags. The same examples. I just couldn't hold it all in my head, and there was nowhere to look it up _without leaving my flow_.

---

## 💡 The Solution

**Dockerfile Reference** is a single-page interactive reference tool that puts everything you need about Dockerfile instructions in one place, right in your browser, designed to be **fast to scan and impossible to misread.**

No walls of text. No hunting through navigation. No switching context.

The app has three panels that work together:

- **Left panel** - a searchable, filterable cheatsheet of all 18 Dockerfile instructions grouped by category. Hover any instruction for an instant tooltip. Click to explore it fully.
- **Center panel** - a live, syntax-highlighted example Dockerfile where every keyword is interactive. Hover a keyword like `HEALTHCHECK` or `ENTRYPOINT` and get a rich popover right there - with a description, examples, and a link to the full reference.
- **Right panel** - the full deep-dive for whichever instruction you've selected: syntax variants, a full parameter table (including which flags are BuildKit-only), copy-ready code examples, and related instructions.

The entire reference is available offline. There's no backend, no login, no tracking. It's a static site built on a single well-structured `DATA.json` file that the community can contribute to directly.

---

## ✨ Features

### 🎨 Interface

- **Dark / Light theme toggle** - switch between a GitHub-dark dark theme and a clean light theme; preference is saved to `localStorage`
- **Three-panel split layout** - all panels visible simultaneously, each independently scrollable; no hiding, no tabs, no modals
- **Fully keyboard navigable** - arrow keys to move through the instruction list, `Escape` to clear active selection, `/` to focus search
- **No layout breaks** - fixed column widths mean the layout never reflows as you interact

### 🔍 Search & Filter

- **Real-time search** - filters the left panel by instruction name, summary, tags, and parameter names as you type
- **Category filter pills** - filter by category (Base, Execution, Filesystem, Network, Security, etc.), each color-coded to match the instruction badges
- **Global search bar** in the navbar - focuses the left panel and scrolls to the first match

### 📖 Left Panel Cheatsheet

- All **18 Dockerfile instructions** listed and grouped by category
- Each card shows the **instruction keyword** (color-coded by category), a one-line summary, and a deprecated badge where relevant
- **Hover tooltips** on each card - instant summary without leaving the list
- **Active state** - the selected instruction is highlighted with a colored left border

### 🖊️ Center Panel - Interactive Dockerfile

- A **realistic example Dockerfile** (Node.js multi-stage production build) rendered with **token-level syntax highlighting**
- Every **instruction keyword** is a clickable, hoverable span
- **Large hover popovers** on keywords - show the instruction name, summary, description excerpt, and a live code example
- Clicking a keyword **sets it as the active instruction** in the right panel
- Syntax coloring for flags (`--flag`), paths, strings, comments, and plain tokens - each in a distinct color
- **macOS-style window chrome** (traffic-light dots + filename) for that familiar editor feel
- **Category color legend** below the Dockerfile

### 📚 Right Panel - Full Reference

- **Instruction name** in large monospace heading
- **Category badge** and deprecated warning banner
- **Full description** in readable prose
- **All syntax variants** in styled code blocks
- **Parameter table** - Name, Type, Required, Default, Description columns; BuildKit-only params flagged with a badge
- **Examples** - each with a title, description, and a copy-to-clipboard code block
- **Layer info strip** - at-a-glance pills for: Creates Layer, Persists in Image, Runtime Override (with the actual flag name)
- **Related instructions** - clickable chips to jump to related instructions without going back to the left panel
- Instruction-specific extras: `ENTRYPOINT` shows the CMD interaction matrix; `EXPOSE` shows a common ports reference; `STOPSIGNAL` shows a signal reference table; `HEALTHCHECK` shows exit code meanings

### 📋 Copy & Productivity

- **Copy to clipboard** button on every code block - single click, visual confirmation
- **Keyboard shortcut `/`** to instantly focus the search bar from anywhere on the page
- **Smooth scroll** to active instruction in left panel when selected from center panel

### 🔧 Technical

- **Zero backend** - fully static, no API calls, no database
- **Offline capable** - all data is bundled at build time from `DATA.json`
- **No external UI library** - Tailwind CSS only, no component library dependencies
- **Fast** - no heavy syntax highlighting library; uses a lightweight custom tokenizer
- **Fully typed** - end-to-end TypeScript, all data shapes defined as interfaces
- **Open data** - all instruction data lives in a single `DATA.json` file anyone can contribute to

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- bun, npm, yarn, or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/iAkashPattnaik/docker_hub.git
cd dockerfile-reference

# Install dependencies
bun install

# Start the development server
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
bun run build
bun run start
```

### Deploy to Vercel (recommended)

```bash
npx vercel
```

Or click the button below:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/iAkashPattnaik/docker_hub)

---

## 📁 Project Structure

```
dockerfile-reference/
├── app/
│   ├── page.tsx              # Root layout - navbar + 3-panel grid
│   ├── layout.tsx            # HTML shell, font loading, theme provider
│   └── globals.css           # CSS variables, dark/light theme, scrollbar styles
├── components/
│   ├── Navbar.tsx            # Top bar - logo, global search, theme toggle
│   ├── LeftPanel.tsx         # Cheatsheet - search, category pills, instruction list
│   ├── CenterPanel.tsx       # Interactive Dockerfile with token highlighting
│   ├── RightPanel.tsx        # Full instruction reference view
│   ├── Tooltip.tsx           # Reusable floating tooltip (sm + lg sizes)
│   ├── InstructionCard.tsx   # Individual card in the left panel
│   ├── CodeBlock.tsx         # Syntax-highlighted code block + copy button
│   └── ParameterTable.tsx    # Parameter table for the right panel
├── lib/
│   ├── data.ts               # Typed imports + helper functions from DATA.json
│   ├── context.tsx           # Global app state (active instruction, search, category)
│   └── tokenize.ts           # Lightweight Dockerfile line tokenizer
├── DATA.json                 # ← The single source of truth for all instruction data
├── DATA.md                   # Human-readable version of DATA.json
└── public/
    └── ...
```

---

## 🗂️ Data Schema

All instruction data lives in `DATA.json`. The top-level shape is:

```ts
{
  "$schema": string,
  "meta": { version, lastUpdated, source },
  "instructions": Instruction[],       // 18 instructions
  "buildkitDirectives": { ... },       // syntax + escape directives
  "categories": Category[],            // 10 categories with colors
  "quickReferenceTable": QuickRef[]    // flat summary table
}
```

Each `Instruction` contains:

```ts
{
  id: string                    // e.g. "healthcheck"
  name: string                  // e.g. "HEALTHCHECK"
  summary: string               // one-line description
  description: string           // full prose description
  deprecated: boolean
  syntax: string[]              // all valid syntax variants
  layer: {
    createsLayer: boolean
    persistsInImage: boolean
    overridableAtRuntime: boolean
    runtimeFlag: string | null
  }
  parameters: Parameter[]
  examples: Example[]
  relatedInstructions: string[]
  tags: string[]
  category: string
}
```

Want to add a missing detail, fix an example, or add a new `tags` entry? Just edit `DATA.json` and open a PR - no code changes required.

---

## 🤝 Contributing

Contributions are what make open source great. Here's how you can help:

### Fix or improve instruction data

Edit `DATA.json` directly. Every instruction has `description`, `examples`, `parameters`, and `tags` fields that can always be improved. This is the highest-impact contribution - no coding required.

### Fix a bug or add a feature

1. Fork the repository
2. Create your branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

### Open an issue

Found something wrong in the data? A command that's missing a parameter? An example that doesn't work? [Open an issue](https://github.com/iAkashPattnaik/docker_hub/issues) - even a one-line bug report helps.

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for full guidelines.

---

## 🗺️ Roadmap

- [ ] **Mobile layout** - responsive single-column view for phones and tablets
- [ ] **Custom Dockerfile input** - paste your own Dockerfile and get it highlighted interactively
- [ ] **Docker Compose reference** - same cheatsheet format for `docker-compose.yml` keys
- [ ] **Version toggle** - switch between Dockerfile syntax versions (1.0, 1.4, 1.6)
- [ ] **BuildKit flag** - toggle to show/hide BuildKit-only parameters
- [ ] **Print / PDF export** - one-page cheatsheet export
- [ ] **i18n** - translations for the UI and instruction descriptions

Have a feature idea? [Open a discussion →](https://github.com/iAkashPattnaik/docker_hub/discussions)

---

## 📄 License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for more information.

---

<div align="center">

Built with frustration, love, and too many browser tabs.

**If this saved you a Google search, give it a ⭐**

</div>
