# Hausdorff Space

Website of Hausdorff Space, a Nairobi intellectual collective: mathematics, science, philosophy, and public decompositions of research papers and patents.

Live: https://hausdorff-space.vercel.app

Projects of the collective:

- **Nolad — Nothing Lost After Deadline**: documented, deployable machine learning solutions from Kaggle competitions.
  - Live Platform: https://nolad.vercel.app
  - GitHub Repository: https://github.com/GabuGravin41/Nolad
  - Links configured in `App.tsx` (`noladUrl` & `noladGithubUrl`).

Contact:
- Collective: `hausdorfspaceT2@gmail.com`
- Founder (Dalton Omondi): `daltonomondi588@gmail.com`

## Stack

- React 19, TypeScript, Vite
- Tailwind CSS (CDN), KaTeX (CDN) for inline mathematics, D3 for the separation-axiom visualisation
- One Vercel serverless function (`api/openrouter.ts`) that proxies the Virtual Colloquium to OpenRouter

## Local development

```bash
npm install
cp .env.example .env.local   # then put your OpenRouter key in it
npm run dev                  # Vite on :3000, Express proxy on :3001
```

## Deploying on Vercel

1. Import the repository at https://vercel.com/new (framework preset: Vite; build `npm run build`; output `dist`).
2. Add the environment variable `OPENROUTER_API_KEY` (server-side; do not prefix it with `VITE_`). The old name `VITE_OPENROUTER_API_KEY` is still read as a fallback.
3. Deploy.

The proxy pins the model (`OPENROUTER_MODEL`, default `deepseek/deepseek-chat`), caps output at 1,500 tokens and rejects inputs above 12,000 characters, so the endpoint cannot be used to run arbitrary models on your key.

## Editing content

All content is in `App.tsx`:

- `socialLinks`: set a URL to show a link; `null` hides it.
- `publications`: empty until a decomposition is published; add `{ type, title, summary, url }` for each one. The section shows a short "in progress" note while the list is empty.
- `noladUrl`: update if Nolad moves to a custom domain.

Older deployment notes are in `docs/`.
