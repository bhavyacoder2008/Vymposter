# Vymposter

**One AI. Spot the imposter.**

Vymposter is a social deduction game for 3–8 friends and one undercover AI. Everyone gets a fresh alias, answers the same prompt, and has a minute to question the others. Can you catch the AI before the vote?

**The frontend is ready to preview.** You can explore the animated home screen, try the room forms, and adjust sound and motion. Rooms are local previews. Multiplayer, the AI opponent, and playable rounds are still in development.

![Vymposter home screen with five animated characters on a rooftop above the Create Room and Join Room buttons](frontend/src/design-system/reference/desktop.png)

[Mobile view](frontend/src/design-system/reference/portrait.png) · [Room setup](frontend/src/design-system/reference/form.png) · [Design system](frontend/src/design-system/README.md) · [Game rules](PRD.md)

## Run locally

Use Node.js 22.12 or newer with npm. The frontend runs without API keys or a backend.

```sh
git clone https://github.com/bhavyacoder2008/Vymposter.git
cd Vymposter/frontend
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose **Create Room**, enter a display name, select 3, 5, or 7 rounds, and click **Preview Room**. You can also try **Join Room** with a sample code such as `VYM123`.

## How a round works

| Phase | Time | What happens |
| --- | ---: | --- |
| Answer | 30s | Write a private answer in up to 150 characters. |
| Read | 15s | Compare the answers under anonymous names. |
| Discuss | 60s | Ask follow-up questions and defend your story. |
| Vote | 15s | Pick the player you suspect. The AI votes too. |
| Reveal | — | Unmask everyone and see the scores. |

The group catches the AI only when it receives the most votes outright. A tie lets it escape. See the [product requirements](PRD.md) for prompt modes, scoring, and match rules.

## Development

The frontend uses React 19, Vite, and Tailwind CSS 4. Start with the [home screen](frontend/src/features/home/Home.jsx) for layout and interactions or the [design system](frontend/src/design-system/README.md) for shared controls, colors, and typography.

Run these commands from `frontend/`.

| Command | Purpose |
| --- | --- |
| `npm run build` | Build the production site in `dist/`. |
| `npm run preview` | Serve the latest production build locally. |
| `npx playwright install chromium` | Install the test browser before the first test run. |
| `npm test` | Build the site and run the [Playwright suite](frontend/tests/home.spec.js). |

The tests cover desktop and mobile layouts, rotation, animations, reduced motion, room forms, keyboard navigation, and saved preferences.
