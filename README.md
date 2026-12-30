# mdmahfuzurrahman.github.io

Personal site of **Md. Mahfuzur Rahman (Mahim)**, ML researcher and engineer.

Live at <https://mahim-sama.github.io/mdmahfuzurrahman.github.io/>.

Built with [Astro](https://astro.build) and TypeScript. It is a **static site**: every page is turned into plain HTML
when the site is built, then GitHub Pages serves those files. There is no server or database. The little JavaScript
on the page only drives animations and a few interactive bits.

---

## Contents

1. [Quick start](#quick-start)
2. [The stack: languages and libraries](#the-stack-languages-and-libraries)
3. [How the project is organised](#how-the-project-is-organised)
4. [How a page gets built](#how-a-page-gets-built)
5. [Core ideas, with examples from this code](#core-ideas-with-examples-from-this-code)
6. [Editing content](#editing-content)
7. [Deploying](#deploying)
8. [A suggested learning path](#a-suggested-learning-path)
9. [Glossary](#glossary)

---

## Quick start

Requires **Node.js 22.23 or newer** (24 recommended). Node runs JavaScript outside the browser; here it runs the build tools.

```bash
npm install         # download the libraries listed in package.json into node_modules/
npm run dev         # live dev server: http://localhost:4321/mdmahfuzurrahman.github.io/
npm run build       # production build into dist/
npm run preview     # serve the dist/ build locally, to check it before pushing
npx astro check     # type-check every .astro and .ts file
```

Notes:

- **The URL needs the `/mdmahfuzurrahman.github.io/` part.** `astro.config.mjs` sets that as the site's base path,
  because GitHub serves this repo under that folder. `http://localhost:4321/` alone shows a 404.
- **The dev server reloads by itself** when you save a file. Restart it only after editing `astro.config.mjs` or
  installing packages.
- **The dev server runs in the background**, so Ctrl+C in the terminal does not stop it. Use:
  ```bash
  npx astro dev status   # is it running, and on which port?
  npx astro dev logs     # its output and errors
  npx astro dev stop     # stop it
  ```
- **`npm` vs `npx`:** `npm` installs packages and runs the shortcuts in `package.json` (`npm run dev` runs the
  `"dev"` script, which is just `astro dev`). `npx` runs a tool's command directly (`npx astro check`).

---

## The stack: languages and libraries

### Languages

| Language | Where | What it does here |
| --- | --- | --- |
| **Astro** (`.astro`) | `src/components/`, `src/layouts/`, `src/pages/` | Components: HTML plus a code block on top, scoped CSS and optional scripts. Runs at build time. |
| **TypeScript** (`.ts`) | `src/data/`, `src/scripts/`, inside `.astro` files | JavaScript with types. Catches mistakes (a typo in a field name, a missing value) before the site is built. |
| **CSS** | `src/styles/global.css`, `<style>` blocks in components | All styling, layout, theming and most animations. |
| **HTML** | inside `.astro` files | The page structure. |
| **Google Apps Script** (`.gs`) | `tools/contact-form.gs` | JavaScript that runs on Google's servers and saves contact-form messages to a Google Sheet. |
| **YAML** | `.github/workflows/deploy.yml` | Instructions for GitHub Actions: how to build and publish the site. |

### Libraries (from `package.json`)

| Package | Why it is here |
| --- | --- |
| [`astro`](https://docs.astro.build) | The framework: turns components and data into static HTML, bundles CSS and scripts, runs the dev server. |
| [`sharp`](https://sharp.pixelplumbing.com) | Image processing. Astro uses it to resize photos and convert them to WebP at build time. |
| [`simple-icons`](https://simpleicons.org) | SVG paths for brand logos (GitHub, Scholar, PyTorch, Docker…). Used by `Icon.astro` and the skills tiles. |
| `@fontsource-variable/inter` | The body font (Inter), served from the site instead of Google Fonts. |
| `@fontsource-variable/jetbrains-mono` | The monospace font used for labels, tags and code-like text. |
| `@fontsource/instrument-serif` | The serif font for big headings. |
| `typescript`, `@astrojs/check` | Dev tools only: type checking (`npx astro check`). Not shipped to visitors. |

There is **no UI framework** (no React, Vue or Tailwind). Interactivity is written in plain TypeScript
using standard browser APIs, and the drawings use the `<canvas>` element.

---

## How the project is organised

```text
astro.config.mjs        ← site URL and base path
package.json            ← libraries and npm scripts
tsconfig.json           ← TypeScript settings (strict mode)

src/
  data/site.ts          ← ALL the text and content: bio, jobs, projects, papers, links
  pages/
    index.astro         ← the home page: stacks the sections in order
    404.astro           ← "page not found"
    robots.txt.ts       ← generates /robots.txt (tells search engines they may crawl)
    sitemap.xml.ts      ← generates /sitemap.xml (lists pages for search engines)
  layouts/
    Base.astro          ← the <html>/<head> shell: SEO tags, theme, reveal-on-scroll, lightbox
  components/           ← one file per section of the page
    Nav.astro           ← top bar, section links, dark/light toggle
    Hero.astro          ← name, headline, animated background, profile links
    About.astro         ← intro + "Read more" tray, facts card, interests, skills tiles
    Publications.astro  ← papers, each with an animated figure
    Work.astro          ← Hugging Face cards and GitHub project tiles with filters
    Experience.astro    ← job, highlights with live diagrams, tool tags
    Learning.astro      ← certificates and courses
    Activities.astro    ← activities with image lightbox
    Contact.astro       ← contact form and links
    Footer.astro
    Icon.astro          ← reusable SVG icon (brand logos and UI glyphs)
    Rich.astro          ← renders **key terms** from site.ts as highlighted words
  scripts/              ← browser-side TypeScript (animations, interactivity)
    hero-field.ts       ← hero background: LiDAR sweep, network packets, cursor "sensor"
    constellation.ts    ← stars and links behind the Research / Build / Interests rows
    detector.ts         ← object-detector box that hunts for a profile icon
    about.ts            ← TOEFL counter, cursor spotlight, interest "neighbours", Dhaka clock
    experience.ts       ← live diagrams for each job highlight (some really compute, e.g. fuzzy c-means)
    figures.ts          ← one looping animation per paper
    url.ts              ← helper that adds the base path to file links
  styles/global.css     ← design tokens (colours, fonts, radii), themes, shared styles
  assets/               ← images that get optimised at build time (portrait, certificates)

public/                 ← files copied as-is: favicon, CV and certificate PDFs, logos
tools/contact-form.gs   ← backend for the contact form (runs on Google, not in this repo's build)
.github/workflows/deploy.yml ← builds and publishes on every push
```

The rule of thumb: **content lives in `site.ts`, layout and style live in `components/`, motion lives in `scripts/`.**

---

## How a page gets built

```text
src/data/site.ts ──┐
                   ├──▶ components (.astro) ──▶ pages/index.astro ──▶ astro build ──▶ dist/index.html
src/assets/*.jpg ──┘        │                                                          + CSS + JS + images
                            └─ <script> imports src/scripts/*.ts ──▶ bundled into small .js files
```

1. **`astro build` opens `src/pages/index.astro`.** Every file in `pages/` becomes a URL.
2. `index.astro` **fetches the TriCosmos download count** from the Hugging Face API (falling back to a fixed number
   if offline), then places the section components in order.
3. Each component's **frontmatter** (the code between the `---` lines) runs **once, at build time**. It imports
   data from `site.ts` and prepares it.
4. The component's HTML is filled in with that data, and its `<style>` is scoped to it.
5. Any `<script>` in a component is bundled and runs **later, in the visitor's browser**.
6. The output in `dist/` is plain HTML, CSS, JS and images. GitHub Pages serves those files.

The key distinction: **frontmatter runs on your machine during the build; `<script>` runs in the visitor's browser.**

---

## Core ideas, with examples from this code

### 1. An Astro component

`src/components/Rich.astro` is a small example (trimmed here; the real file also handles the animated marker):

```astro
---
// Frontmatter: runs at build time.
interface Props { text: string; sweep?: string[] }   // the inputs this component accepts
const { text, sweep = [] } = Astro.props;             // read them
const parts = text.split('**');                       // "a **b** c" → ['a ', 'b', ' c']
---

{parts.map((part, i) =>
  i % 2 === 0 ? part : <strong class="kw">{part}</strong>   // odd parts were inside ** **
)}
```

It is used like an HTML tag, passing **props**: `<Rich text={p.text} />`.
`{ ... }` inside the HTML means "evaluate this JavaScript expression".

### 2. Content separated from layout

`site.ts` exports plain TypeScript objects and arrays:

```ts
export const projects: Project[] = [
  { title: 'PCMDE', blurb: '…', tags: ['YOLOv12', '…'], links: [...], kind: 'research' },
];
```

`Work.astro` imports them and loops with `.map()`:

```astro
{projects.map((p) => (
  <li class="project card">
    <h4>{p.title}</h4>
    <p class="project-blurb"><Rich text={p.blurb} /></p>
  </li>
))}
```

Adding a project means adding one object to the array. The `Project` **type** makes TypeScript complain if a
field is missing or misspelled.

### 3. Scoped vs global CSS

- A `<style>` block inside a component only affects **that component**. Astro adds a hidden attribute
  (`data-astro-cid-…`) to its elements so styles can't leak to other sections.
- `src/styles/global.css` applies **everywhere**: fonts, colours, buttons, tags, and the `.kw` keyword style.
- `:global(...)` inside a component's style escapes the scoping on purpose (used for classes added by scripts,
  like `.is-in`).

### 4. Design tokens and the dark/light theme

`global.css` defines **CSS custom properties** (variables) once and uses them everywhere:

```css
:root               { --accent: #2ef5a8; --text: #e6ecf5; --text-2: #98a3b8; }  /* dark */
[data-theme='light'] { --accent: #0b7a55; --text: #2b2219; --text-2: #5a4a3a; }  /* light */
.kw { color: var(--text); }
```

The theme button (`Nav.astro`) only flips one attribute, `<html data-theme="light">`, and saves the choice in
`localStorage`. Every colour updates because they all read the variables. A tiny script in `Base.astro` applies
the saved theme **before the page paints**, so there is no flash of the wrong theme.

`color-mix(in srgb, var(--accent) 20%, transparent)` is used a lot: it makes a see-through version of a colour,
so one accent colour produces all its tints.

### 5. Reveal-on-scroll with `IntersectionObserver`

Any element with `data-reveal` fades in when scrolled into view. The script in `Base.astro`:

```ts
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
});
document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
```

JavaScript only adds a class; **CSS does the animation** (`.is-in .something { … }`). The canvas animations use
the same observer to pause when off screen, which saves battery.

### 6. Canvas animations

The hero background, research figures and experience diagrams are drawn on `<canvas>` with the 2D drawing API
(`ctx.beginPath()`, `ctx.arc()`, `ctx.fill()` …), redrawn every frame with `requestAnimationFrame`.
`figures.ts` draws each figure as a **pure function of time** (same `t` → same picture), which makes them easy to
pause and to show as a still frame for visitors who prefer reduced motion.

### 7. Accessibility and reduced motion

- `@media (prefers-reduced-motion: reduce) { … }` turns off animations for people who set that in their OS.
- `aria-label`, `aria-hidden` and `aria-pressed` describe things to screen readers.
- The "Read more" tray uses the native `<details>`/`<summary>` elements, so it works with a keyboard and even
  without JavaScript.

### 8. SEO (search engines)

`Base.astro` writes the `<title>`, meta description, social-preview tags (`og:…`) and a **JSON-LD** block:
structured data that tells Google "this page is about a Person, here are their papers and profiles". It is built
from `site.ts`, so new papers and links are included automatically. `robots.txt.ts` and `sitemap.xml.ts` are
**endpoints**: TypeScript files in `pages/` that return text instead of HTML.

### 9. Images

Images in `src/assets/` go through `getImage()` from `astro:assets`, which resizes and converts them to WebP at
build time (a 1.6 MB photo becomes ~190 KB). Files in `public/` are copied untouched, and links to them go
through the `url()` helper so the base path is added.

### 10. Contact form without a server

The form `POST`s to a Google Apps Script web app (`tools/contact-form.gs`), which appends a row to a Google
Sheet and can e-mail you. A hidden "website" field catches spam bots. If sending fails, the form offers to open
the visitor's e-mail app instead. Setup steps are at the top of that file; the deployment's
**Who has access** setting must be **Anyone**, or every message fails with HTTP 403.

---

## Editing content

Nearly everything on the page comes from **[`src/data/site.ts`](src/data/site.ts)**.

| To change… | Edit in `site.ts` |
| --- | --- |
| Headline, hero focus words | `profile.headline`, `profile.typed`, `profile.focus` |
| Short intro (above "Read more") | `profile.aboutShort` |
| Full About text (inside the tray) | `profile.about`, a list of `{ label, text }` (labels: Now / Research / Next) |
| Research interests | `profile.interests` |
| Social links | `socials` |
| Job and highlights | `experience` |
| Skills tiles | `skills` (logos are matched by name in `About.astro`) |
| Hugging Face cards | `hfWorks` (download count: `hfDownloads`) |
| Project tiles | `projects` |
| Papers | `publications`. `featured: true` puts a paper at the top; `citations` shows its Scholar count |
| Citation totals | `scholar` (Google Scholar has no API, so update by hand) |
| Certificates, courses | `certificates`, `shortCourses` |
| Activities | `activities` |
| Contact form endpoint | `contactEndpoint` |

**Key terms:** wrap a phrase in `**double stars**` in any intro, about, highlight, Hugging Face or project text and it
is shown highlighted. Keep it to a few per paragraph.

**Files:**

- **PDFs** (CV, certificates) go in `public/docs/` and are referenced as `docs/<file>.pdf`.
  To update the CV, replace `public/docs/CV_of_Md__Mahfuzur_Rahman_v2.pdf` (or change `profile.cv`).
- **Images** go in `src/assets/`. The hero photo is `src/assets/portrait.jpg`; certificates are in `src/assets/certs/`.
- **Skill logos:** most come from `simple-icons`. Ones it lacks (Kivy) are PNG stencils in `public/logos/`.

**Sideways rows:** add `data-rail="name"` to a list to make it scroll sideways on phones (add `class="rail-wide"` for every screen), or `data-more="3"` to show its first 3
items with a "Show all" button. Both live in `src/scripts/phone.ts` and the end of `global.css`; without `rail-wide`, desktop is unaffected.
Hugging Face cards need a `figure`, like the papers. Project tiles can be `kind: 'research' | 'tool' | 'learning'`.

**Research figures:** each paper picks an animation with `figure.kind`. To add one, write a new figure in
`src/scripts/figures.ts` (a `draw(g, t, palette)` function on a 320×200 canvas) and register it in `FIGURES`.

---

## Deploying

Every push to `master` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on GitHub's servers.
It installs the packages, runs `astro build`, and publishes `dist/` to GitHub Pages. It also rebuilds every
Monday so the Hugging Face download count stays current. There is no `npm` deploy command; **pushing is deploying**.

```bash
npm run build && npm run preview   # check the real build locally first
git push origin master             # publish; watch progress in the repo's Actions tab
```

**One-time setup:** in the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

---

## A suggested learning path

Each step builds on the last; read the named file alongside it.

1. **HTML and CSS basics:** elements, classes, the box model, flexbox and grid.
   Read `Footer.astro`, then the `.projects` grid in `Work.astro`.
2. **CSS variables and themes:** the top of `global.css`, then `Nav.astro`'s theme toggle.
3. **JavaScript/TypeScript basics:** variables, arrays, objects, `.map()`, arrow functions, template strings
   (`` `${x}` ``), types and interfaces. Read `site.ts`, then `url.ts` (five lines).
4. **Astro components:** frontmatter, props, `{expressions}`, scoped styles. Read `Rich.astro`, then `Icon.astro`,
   then `Work.astro`. Docs: <https://docs.astro.build/en/basics/astro-components/>
5. **The DOM and events:** `querySelector`, `addEventListener`, `classList`. Read the `<script>` in `Work.astro`
   (project filters), then `Contact.astro` (form sending with `fetch`).
6. **Browser APIs:** `IntersectionObserver` (`Base.astro`), `localStorage` (`Nav.astro`), `<dialog>` (lightbox).
7. **Canvas and animation:** `requestAnimationFrame` and the 2D context. Start with `detector.ts` (80 lines),
   then `constellation.ts`, then one figure in `figures.ts`.
8. **Build and deploy:** `astro.config.mjs`, `package.json` scripts, `deploy.yml`.

Useful references: [MDN Web Docs](https://developer.mozilla.org) (HTML, CSS, JavaScript, browser APIs),
[Astro docs](https://docs.astro.build), [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html).

---

## Glossary

| Term | Meaning |
| --- | --- |
| **Static site** | Pages are generated once at build time and served as plain files; nothing runs on a server per visit. |
| **Build** | Turning the source (`src/`) into the final website (`dist/`). |
| **Component** | A reusable piece of the page (a section, an icon) in its own `.astro` file. |
| **Frontmatter** | The code between the `---` lines at the top of a `.astro` file; runs at build time. |
| **Props** | Inputs passed to a component, like attributes on an HTML tag. |
| **Scoped style** | CSS that only applies inside its own component. |
| **Design token** | A named value (colour, font, radius) stored as a CSS variable and reused everywhere. |
| **Base path** | The folder the site lives under on GitHub Pages: `/mdmahfuzurrahman.github.io/`. |
| **Endpoint** | A file in `pages/` that returns data (text, XML) instead of an HTML page. |
| **HMR** | Hot Module Replacement: the dev server updates the open page when you save a file. |
| **JSON-LD** | Structured data in the page `<head>` that describes you to search engines. |
| **`node_modules/`** | Where `npm install` puts downloaded libraries. Never edit or commit it. |
| **`dist/`** | The built site. Generated; not committed (it is in `.gitignore`). |
| **GitHub Actions** | GitHub's automation; here it builds and publishes the site on every push. |
