# AT&T-Themed AI Sales Coach

A polished, **AT&T-inspired** (unofficial) multi‑modal AI coaching app for wireless sales. It lets you:
- Chat for **OPUS help**, **sales suggestions**, **pitch coaching**, and **tactics**.
- **Upload photos** (price sheets, promos, displays, screenshots) to get quick coaching tips.
- Use **Quick Prompts** and a built-in **Playbook** for repeatable workflows.
- Run in **Demo Mode** without an API key, or connect your own **OpenAI API key** via the backend proxy.

> ⚠️ Brand note: This app uses **AT&T-inspired colors only**. No trademarks/logos are shipped. You may add official assets if you have rights to do so.

## Monorepo layout
```
att-ai-coach/
├─ app/        # React + Vite + TS PWA frontend
├─ server/     # Node + Express + TS proxy to OpenAI
├─ LICENSE
└─ README.md
```

## Quick start
1) **Install Node 18+** (or newer).  
2) In one terminal:
```bash
cd server
cp .env.example .env
# Edit .env and set OPENAI_API_KEY=...
npm i
npm run dev
```
This starts the API on `http://localhost:8787`.

3) In a second terminal:
```bash
cd app
npm i
npm run dev
```
Open the URL that Vite prints (usually `http://localhost:5173`). The frontend talks to the server proxy.

### Production build
```bash
cd app && npm run build
# serve /app/dist via any static host, point VITE_API_BASE to your server URL
```

## Environment variables (server)
Create `server/.env`:
```
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
PORT=8787
```
- `OPENAI_MODEL` can be changed to a compatible chat/vision model.

## Demo Mode (no API key)
If `OPENAI_API_KEY` is missing, the server returns **safe, rule‑based mock coaching** so you can test UI and flows.

## Features
- Clean, tablet-friendly UI with **AT&T-inspired theme**.
- **Chat + Image upload** (camera or files).
- **Quick prompts** for OPUS help, sales frameworks, rebuttals.
- **Playbook** tab with editable checklists.
- **Local history** stored in browser (IndexedDB) and clearable.
- **Keyboard & a11y friendly** (tab focus, ARIA labels, high contrast).
- **PWA**: installable on iPad/iPhone for full‑screen.

## Important
- Do **not** paste customer PII or internal proprietary OPUS screens if your policy forbids it.
- This app is **not** an official AT&T product.

## License
MIT — see `LICENSE`.
