# mdmahfuzurrahman.github.io

Personal site of **Md. Mahfuzur Rahman (Mahim)**, Machine Learning Engineer.
Live at <https://mahim-sama.github.io/mdmahfuzurrahman.github.io/>.

Built with [Astro](https://astro.build): a static site with almost no JavaScript, deployed to GitHub Pages by a GitHub Action.

## Editing content

Nearly everything on the page comes from **one file: [`src/data/site.ts`](src/data/site.ts)**.
Edit it to add a publication, project, course, certificate or activity. You don't need to touch any layout code.

| To change… | Edit |
| --- | --- |
| Bio, headline, interests | `profile` in `src/data/site.ts` |
| Social links | `socials` |
| Job and highlights | `experience` |
| Featured model (TriCosmos) | `featured` |
| Project cards | `projects` |
| Papers | `publications` (your name is highlighted automatically). `featured: true` puts a paper in the "Current focus" block; `citations` shows its Google Scholar count |
| Citation totals | `scholar`. Google Scholar has no API, so update these numbers by hand |
| "Currently working on" | `profile.now`, plus the featured papers |
| Certificates and short courses | `certificates`, `shortCourses` |
| Activities | `activities` |
| Contact form endpoint | `contactEndpoint` |

Files:

- **PDFs** (CV, certificates) go in `public/docs/` and are referenced as `docs/<file>.pdf`.
  To update the CV, replace `public/docs/CV_of_Md__Mahfuzur_Rahman_v2.pdf` (or change `profile.cv`).
- **Images** go in `src/assets/` and are resized and converted to WebP at build time.
  The hero photo is `src/assets/portrait.jpg`; certificate images are in `src/assets/certs/`.

## Research figures

Each publication has a small looping animation of its core idea, drawn on a `<canvas>` by
[`src/scripts/figures.ts`](src/scripts/figures.ts). A paper picks its animation with `figure.kind` in `site.ts`.
To add one for a new paper, write a new `Figure` in that file (a `draw(g, t, palette)` function that is a pure
function of time on a 320×200 canvas) and register it in `FIGURES`. Figures only animate while on screen,
and show a single still frame for visitors who prefer reduced motion.

## Contact form

The form posts to a Google Apps Script web app that appends rows to a Google Sheet.
The script is in [`tools/contact-form.gs`](tools/contact-form.gs), and the setup steps are at the top of that file.
The deployment's **Who has access** setting must be **Anyone**, otherwise every message fails with HTTP 403.
If sending fails, the form offers to open the visitor's e-mail app with the message pre-filled.

## Running locally

Requires Node.js 22.23 or newer (24 recommended).

```bash
npm install
npm run dev       # http://localhost:4321/mdmahfuzurrahman.github.io/
npm run build     # production build into dist/
npm run preview   # serve the production build
```

## Deploying

Every push to `master` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the site and publishes it to GitHub Pages.
It also rebuilds every Monday so the Hugging Face download count stays current.

**One-time setup:** in the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

## Project layout

```
src/
  data/site.ts         ← all content
  components/          ← one file per page section
  layouts/Base.astro   ← <head>, theme, lightbox
  scripts/sensor.ts    ← the RGB / thermal / LiDAR portrait effect
  scripts/figures.ts   ← animated research figures (one per paper)
  styles/global.css    ← design tokens (colours, fonts) and shared styles
public/
  docs/                ← CV and certificate PDFs
  favicon/
tools/
  contact-form.gs      ← Google Apps Script backend for the contact form
```
