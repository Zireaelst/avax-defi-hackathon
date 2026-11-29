# DeFi Hackathon · 4Vision × Team1 Türkiye

Hackathon site for the Avalanche DeFi Hackathon (online kickoff 2 Dec 2026, in person 5 Dec 2026 at Arkhaus İstanbul).
Static HTML/CSS/JS with no build step.

| File | What it holds |
| --- | --- |
| `config.js` | **All content**: dates, tracks, program, prizes, jury, criteria, partners, FAQ, links |
| `index.html` | Page structure |
| `styles.css` | 4Vision event look on top of Team1 web tokens (red `#E6212F`, radii 12/20/full, JetBrains Mono meta) |
| `app.js` | Rendering, countdown, live program state, track AI prompts, ASCII glyph-field canvases |
| `HACKATHON.md` | **The agent playbook**: rules, timeline, Avalanche setup, judging mapped to a definition of done, submission package. Keep it in sync with `config.js` |
| `AGENTS.md` | Template teams drop into their own repo (`curl -sL <site>/AGENTS.md -o AGENTS.md`) |
| `llms.txt` | Index for agents that look for `/llms.txt` |
| `assets/` | Team1 marks from `avalancheteam1/design-system` (authorized Team1 use only) |

## Edit and preview

```sh
python3 -m http.server 8080
```

When the submission dashboard is ready, set `submitUrl` in `config.js`.

## Deploy

Pushes to `main` deploy on Vercel. Manual: `vercel --prod`.
