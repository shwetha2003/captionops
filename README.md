# CaptionOps

CaptionOps is a video caption review workspace built with React, TypeScript, Vite, and Tailwind CSS. It includes a Bootstrap version of the project queue for a side-by-side migration case study.

![CaptionOps project queue](docs/tailwind-desktop.png)

[Open the live demo](https://shwetha2003.github.io/captionops/)

## Try the workflow

1. Open **Field Notes: Across the Valley** from the project queue.
2. Play the narrated sample or select the second caption to jump to 00:04.
3. Select **Edit caption 2**, make a change, and save it.
4. Select **Approve captions** and **Export WebVTT**. The download includes the revised text and the original timestamps.
5. Return to the project queue. The project now appears under **Approved**.

The demo ships with six clips and stores edits and decisions per browser. It uses fictional projects, assignees, and deadlines. A shared review service and authentication are outside this demo's scope.

## Tailwind migration

The runnable [Bootstrap baseline](legacy.html) and Tailwind queue share the same data. Select **Bootstrap baseline** in the application footer to switch between them.

| Area | Bootstrap baseline | Tailwind implementation |
| --- | --- | --- |
| Tokens | Bootstrap defaults | Tailwind theme tokens for surfaces, typography, borders, and actions |
| Queue layout | Horizontally scrollable table | Semantic table from 768px and stacked cards below it |
| Status | Neutral badges | Reusable badges with labels and status colors |
| Controls | Static queue | Search, status filtering, due-date sorting, and empty-state recovery |

The mobile cards prioritize title, review status, assignee, and due date. The desktop view uses a table to make scanning across several projects easier. Both layouts expose the same review action. The compiled production Tailwind entry stylesheet is about 20 KB before gzip, and the Bootstrap stylesheet loads only on the baseline page. The two screens differ in functionality, so the file sizes describe these build outputs rather than a controlled framework benchmark.

[Bootstrap desktop](docs/bootstrap-desktop.png) · [Tailwind desktop](docs/tailwind-desktop.png) · [Bootstrap mobile](docs/bootstrap-mobile.png) · [Tailwind mobile](docs/tailwind-mobile.png) · [Review screen](docs/review-desktop.png)

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

`npm run build` type-checks the source and generates the static site in `dist/`. Use `npm run preview` to serve that build. Use `npm run demo` for a self-contained HTML copy with videos and styles embedded.

```sh
npx playwright install chromium
npm run build
npm test
```

The browser tests cover playback, seeking, editing, approval, persistence, export contents, filtering, and horizontal overflow at phone and tablet widths. An installed Chromium can be selected with `CAPTIONOPS_CHROMIUM`.

## GitHub Pages

Push this source to the `main` branch of a repository with Pages enabled, then choose **GitHub Actions** in **Settings → Pages → Source**. The included workflow builds and deploys `dist/`. The relative Vite base serves assets correctly under a repository path.

## Demo media

The bundled clips combine Unsplash photos with original demo scripts and speech synthesized using Flite. Photo sources are linked below.

- [Valley](https://images.unsplash.com/photo-1470770841072-f978cf4d019e)
- [City](https://images.unsplash.com/photo-1519501025264-65ba15a82390)
- [Scenic route](https://images.unsplash.com/photo-1500530855697-b586d89ba3ee)
- [Studio](https://images.unsplash.com/photo-1497366754035-f200968a6e72)
- [Forest](https://images.unsplash.com/photo-1448375240586-882707db888b)
- [Desert](https://images.unsplash.com/photo-1473580044384-7ba9967e16a0)
