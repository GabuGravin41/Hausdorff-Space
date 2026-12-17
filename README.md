# Hausdorff Space

Website of Hausdorff Space, a Nairobi intellectual collective: mathematics, engineering, machine learning, and first-principles technical documentation.

Live: https://hausdorff-space.vercel.app

Projects of the collective:

- **Nolad — Nothing Lost After Deadline**: documented, deployable machine learning solutions from Kaggle competitions.
  - Live Platform: https://nolad-sigma.vercel.app
  - GitHub Repository: https://github.com/GabuGravin41/Nolad
- **Nolad Lab — Interactive Mechanics & Control Systems**: browser-based Rust/WASM mechanics and control laboratory featuring 3 interactive systems (including a coupled multi-body mechanism with an exact-mesh rack-pinion gear train and live force-flow inspection), 12 foundational theory modules, and 20 worked problems.
  - Live Platform: https://nolad-lab.vercel.app
  - Contribute: https://nolad-lab.vercel.app/contribute
  - GitHub Repository: https://github.com/GabuGravin41/nolad-lab

Contact:
- `hausdorffspace2@gmail.com`
- `daltonomondi588@gmail.com`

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

- `noladUrl` / `noladLabUrl`: update if either project moves to a custom domain.

Older deployment notes are in `docs/`.
