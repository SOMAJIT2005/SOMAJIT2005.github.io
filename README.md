# Somajit Deb — Personal Portfolio

Static personal portfolio built with **Vite**, **Vanilla JS**, and **Tailwind CSS v4**, configured for GitHub Pages (`https://somajit2005.github.io`).

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Customizing Content (Visual CMS — No Code Needed)

1. Open your live (or local) portfolio at **`/#admin`** (or press **`Ctrl + Shift + E`**).
2. Edit any text, add/reorder/delete projects, timeline entries, skills, certifications, or upload a new portrait photo / résumé PDF while watching the **real-time side-by-side preview**.
3. Open the **Publish Live** tab, paste a GitHub Fine-Grained Personal Access Token (scoped *only* to this repo with **Contents: Read and write**), and click **Publish Changes to Live Site**. It commits `public/content.json` (and any uploaded media) directly to `main`, and GitHub Actions updates your live site in ~30 seconds.

You can also edit [`public/content.json`](public/content.json) directly or use **Download / Import `content.json`** in the CMS panel.

## Deploying to GitHub Pages

1. Create a GitHub repository named `SOMAJIT2005.github.io` and push this project to the `main` branch.
2. In the repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Every push to `main` automatically builds and deploys via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).
