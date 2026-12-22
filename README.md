# ShivanshPortfolio — Next.js

An original, animated voxel-inspired developer portfolio for Shivansh Saxena, implemented with **Next.js App Router and React 19**. A cinematic chooser leads visitors into either the recruiter or freelance experience. Both modes use shareable URLs (`?mode=job` and `?mode=freelance`).

## Local development

Requires Node.js 20.9+ (Node 22 or later recommended).

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production check:

```sh
npm test
npm run build
npm start
```

## Browser smoke test

After the production build, run `npm run test:browser` with Google Chrome installed.
The smoke test starts a temporary local Next.js server and verifies the animated
chooser, canvas rendering, recruiter/freelance modes, project filtering, local
assistant, URL persistence, mobile navigation, and the unconfigured chat API.
Set `PORTFOLIO_BROWSER_CHANNEL=msedge` for Microsoft Edge or
`PORTFOLIO_BROWSER_PATH` for another installed Chromium-compatible binary.
Optional `PORTFOLIO_SCREENSHOTS_DIR` saves local preview screenshots.

## Design and implementation

- App Router layout and metadata, React components and state, and a responsive CSS design system.
- Original procedurally rendered voxel terrain, distinct engineer and builder structures, pointer parallax, floating blocks, pixel tile transitions, and scroll reveals. Canvas geometry is cached; rendering pauses offscreen and respects reduced-motion preferences.
- Recruiter mode: résumé, three internships, selected projects, skills, education, and certifications.
- Freelancer mode: dedicated Mahalaxmi Interiors client case study, web development, graphic design, video editing, AI and automation services, delivery process, and project inquiry. Original scroll-reactive canvas motion graphics are scoped to freelance mode and respect reduced motion. Client illustration depicts service scope, not actual delivered assets.
- Mode-specific CTA, content, and contact form. The form creates a pre-filled email draft; it does not collect or store submissions.
- The standalone client-side portfolio assistant answers common questions from the portfolio data. The optional Next.js API route adds OpenRouter-backed conversational responses, with a server-side key.

## Optional AI assistant

Copy `.env.example` to `.env.local` and fill in `OPENROUTER_API_KEY`. Set `NEXT_PUBLIC_PORTFOLIO_AI_ENABLED=true` to enable remote answers. Restart the development server or rebuild after changing the public flag.

`POST /api/chat` validates the request, limits input/history size, applies best-effort per-instance rate limiting, uses a fixed professional portfolio context, and keeps the OpenRouter key on the server. For a high-traffic or distributed production deployment, replace the in-memory limiter with a shared limit store. Without the key or public flag, the local knowledge assistant is still fully usable. Visitors' chat messages are sent to OpenRouter only when remote AI is enabled. Keep `.env.local` private.

## Deployment

Import the repository into Vercel as a Next.js project. No separate FastAPI service is needed. Configure the optional environment variables in Vercel, build and test a preview deployment, and then connect the custom domain only after review. The existing production portfolio at `shivanshsaxena.dev` is not changed by this repository or a feature-branch push.

## Project layout

- `app/layout.jsx`, `app/page.jsx`: Next.js App Router entry points and metadata.
- `components/Portfolio.jsx`: interactive portfolio sections, mode state, recruiter project filtering, navigation, and contact flow.
- `components/Freelance.jsx`: client case study, services, process, and scroll-driven canvas motion graphics.
- `components/VoxelWorld.jsx`, `lib/voxel.js`: original canvas-based voxel motion graphics and project illustrations.
- `lib/portfolio-data.js`: profile, projects, skills, experience, and local assistant knowledge.
- `app/api/chat/route.js`, `lib/chat-validation.js`: optional server-side conversational AI route.
- `portfolio.css`: responsive visual design.
- `tests/portfolio.test.js`: Node test suite covering modes, project filters, profile data, assistant answers, and API validation; `tests/browser-smoke.js` verifies the production app.

The public phone number has been omitted from the new site's contact details and assistant context. The existing résumé link is retained as requested; edit that document separately if its public phone number should also be removed.
