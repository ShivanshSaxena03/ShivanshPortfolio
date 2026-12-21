# ShivanshPortfolio

An original, animated voxel-inspired portfolio for Shivansh Saxena. The site starts with a choice between recruiter and freelance worlds. Each mode changes the hero, palette, navigation, metrics, work presentation and contact flow.

## Run locally

No Node dependencies or build process are required. From the repository root:

```sh
python -m http.server 8000
```

Open `http://localhost:8000`. To jump directly into a mode, use `?mode=job` or `?mode=freelance`. Visit the base URL in a new tab or choose **Change world** to see the chooser.

## Features

- Procedurally rendered original voxel environment: floating terrain, animated particles, pointer parallax, pixel-tile mode transitions and distinct palettes.
- Responsive layout, keyboard navigation, reduced-motion support, accessible mode selectors, and shareable URLs.
- Experience, project details and metrics based on the latest supplied résumé and existing portfolio; project filters, direct links, and contact draft form.
- Portfolio assistant with local, fact-based answers. No API key or external service is required for the default experience.

## Optional AI backend

The optional FastAPI service is independent from the static site:

```sh
cd backend
python -m venv .venv
# Activate the virtual environment for your shell.
pip install -r requirements.txt
# Copy .env.example to .env, then enter your own OpenRouter API key.
uvicorn main:app --host 0.0.0.0 --port 8001
```

Set `ALLOWED_ORIGINS` to the exact public deployment origins. After deploying the backend, set the `portfolio-chat-api` meta tag in `index.html` to its HTTPS `/chat` endpoint. This keeps secrets server-side and prevents the new repository from silently depending on the legacy portfolio backend. If the service is unavailable, the frontend falls back to its local knowledge answers. The default static mode sends no chat text externally.

## Deployment

Deploy the repository root as a static website (for example, Vercel with no framework/build command). The existing domain will not change until the new project is explicitly connected to `shivanshsaxena.dev` and DNS/domain configuration is updated if needed. The original portfolio repository and its production deployment can stay untouched.

The contact form generates a mailto draft and does not store submissions. The public phone number is intentionally omitted; the résumé links to the existing Drive document.

## Source layout

`index.html` — semantic page structure and metadata; `portfolio.css` — responsive design and motion; `portfolio.js` — portfolio data, mode controls, procedural illustration and assistant; `backend/` — optional API.

`tests/browser-smoke.js` contains a browser smoke test for selection, filters, mode-specific content, layout and local chat. It is intended to be injected into a temporary copy of the page in a clean browser session and is not loaded in production. JavaScript can also be syntax-checked with `node --check portfolio.js`.
