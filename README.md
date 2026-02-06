# Murder Mystery

**Interview suspects. Find the killer.**

A browser-based murder mystery game where you interrogate LLM-powered suspects to solve a murder. Each suspect has a distinct personality, secrets, and an alibi — one of them is lying.

## Features

- **LLM-Powered Suspects** — Each suspect responds dynamically based on their personality, knowledge, and guilt
- **Pressure System** — Guilty suspects crack under sustained questioning with the right evidence
- **Evidence Confrontation** — Present physical evidence to suspects and watch their reactions
- **Multiple Cases** — Hand-authored mysteries with different victims, suspects, and killers
- **Replayable** — LLM variation means conversations differ each playthrough
- **Dark Noir Aesthetic** — Minimal, text-focused UI with a detective noir theme

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Ollama](https://ollama.ai/) running locally with a model (default: `glm4:9b`)

## Quick Start

```sh
# Install dependencies
npm install

# Start Ollama (in another terminal)
ollama serve

# Pull the default model (if not already installed)
ollama pull glm4:9b

# Start the game
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

## How to Play

1. **Select a case** from the main menu
2. **Read the briefing** — learn about the victim and circumstances
3. **Interview suspects** — ask questions, note inconsistencies
4. **Review evidence** — confront suspects with physical evidence
5. **Take notes** — track alibis and contradictions
6. **Make your accusation** — choose who you think is the killer
7. **Get your rating** — based on questions asked, time taken, and evidence found

## Tech Stack

- **SvelteKit** (Svelte 5) + TypeScript
- **Ollama** for local LLM inference
- **Vite** for development and builds

---

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.
