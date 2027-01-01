<p align="center">
  <a href="https://dsdipu.vercel.app/"><img src="academic-site/public/ds.png" width="88" alt="DS monogram"></a>
</p>

<h1 align="center">Dipankar Sarkar · Personal Portfolio</h1>

<p align="center">
  Software Engineering at Green University of Bangladesh<br>
  Projects, research interests, student mentorship and writing
</p>

<p align="center">
  <a href="https://dsdipu.vercel.app/"><img alt="Visit live portfolio" src="https://img.shields.io/badge/Visit_Portfolio-1261D5?style=for-the-badge&logo=vercel&logoColor=white"></a>
  <a href="https://dsdipu.vercel.app/cv"><img alt="View CV" src="https://img.shields.io/badge/View_CV-172B47?style=for-the-badge"></a>
  <a href="https://dsdipu.vercel.app/#contact"><img alt="Contact me" src="https://img.shields.io/badge/Contact_Me-087F78?style=for-the-badge"></a>
</p>

<a href="https://dsdipu.vercel.app/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/portfolio-dark.jpg">
    <img src="docs/portfolio-light.jpg" width="100%" alt="Portfolio homepage with Dipankar’s introduction, portrait and links to research, projects and mentorship">
  </picture>
</a>

## 📌 Overview

I’m Dipankar, a software engineering undergraduate, student mentor and developer. I built this site to share what I make, what I teach and the questions I’m beginning to explore in requirements engineering, machine learning and software architecture.

My featured project is **[MentraLink](https://mentra-link.vercel.app/)**. It brings students and mentors into one place to track sessions, attendance and feedback. You can [explore the source code](https://github.com/dsdipu/MentraLink) or read about [my work with student cohorts](https://dsdipu.vercel.app/mentorship).

## 🧭 Explore the portfolio

| Section | What you'll find |
| --- | --- |
| [Projects](https://dsdipu.vercel.app/projects) | MentraLink, other software projects, demos and source code |
| [Research interests](https://dsdipu.vercel.app/#research) | The software engineering topics I’m exploring |
| [Profile](https://dsdipu.vercel.app/profile) · [Experience](https://dsdipu.vercel.app/experience) | Education, skills, campus leadership and community work |
| [Mentorship](https://dsdipu.vercel.app/mentorship) · [Course materials](https://dsdipu.vercel.app/course-materials) | Student cohorts and resources for C/C++, Java, databases and systems analysis |
| [Awards & certificates](https://dsdipu.vercel.app/achievements) | Academic honours, competitions and a filterable certificate gallery |
| [Writing](https://dsdipu.vercel.app/writing) | Articles on [data structures](https://dsdipu.vercel.app/post-datastructures), [club leadership](https://dsdipu.vercel.app/post-leadership) and [balancing study with mentoring](https://dsdipu.vercel.app/post-balance) |

## ✨ Features

- **Responsive navigation** — A sticky header, collapsible mobile menu and back-to-top controls.
- **Light and dark themes** — The browser remembers the reader’s preference.
- **Print-friendly CV** — Open the CV and use the browser’s print dialog to save a PDF.
- **Contact form** — Compose a message, then review and send it in email or WhatsApp.
- **Portfolio studio** — Create pages, reorder sections, add images, preview edits and restore earlier content.

## 🛠️ Technology stack

| Layer | Tools | Role |
| --- | --- | --- |
| Interface | React 19, TypeScript, CSS, Lucide | Shared layouts, icons and interactive components |
| Build | Node.js, esbuild | Render HTML for each page and bundle browser code |
| Content | JSON, GitHub REST API | Store pages and media in Git with revision history |
| Hosting | Vercel, Node.js Functions | Serve static pages and handle authenticated edits |

## 📂 Project structure

| Path | Purpose |
| --- | --- |
| [`academic-site/app/content.json`](academic-site/app/content.json) | Page content, navigation, theme settings and footer version |
| [`site.tsx`](academic-site/app/site.tsx) · [`globals.css`](academic-site/app/globals.css) | Public layouts, typography, responsive styles and themes |
| [`editor.tsx`](academic-site/app/editor.tsx) | Page and section editor shared by both dashboards |
| [`academic-site/public/`](academic-site/public/) | Logo, portraits, fonts, certificates and uploads |
| [`online/`](online/) · [`api/studio.js`](api/studio.js) | Online sign-in, sessions, content history and publishing |
| [`local/`](local/) | Optional local editor and credential setup |
| [`build-web.cjs`](build-web.cjs) · [`vercel.json`](vercel.json) | Build script, deployment settings and redirects |

## 🚀 Getting started

Install Git and Node.js 22.13 or later.

```sh
git clone https://github.com/dsdipu/portfolioV2.git
cd portfolioV2
npm ci
npm run build
npm run setup
npm start
```

During setup, choose a username and enter a unique password of at least 12 characters twice. The terminal hides the password. Open the [local portfolio](http://127.0.0.1:4173/) or [local editor](http://127.0.0.1:4173/admin). For later sessions, run `npm start`. Press Ctrl+C to stop.

## ⚙️ Editing and publishing

The [online studio](https://dsdipu.vercel.app/admin) lets the owner manage the portfolio from a browser. **Save draft** keeps an encrypted copy in that browser. **Publish** commits the content and uploaded media to `main`. Vercel then builds the public site into `dist/`.

> [!IMPORTANT]
> The repository is public. Hidden entries and previously committed uploads remain readable in Git history. Keep credentials and confidential material out of the repository.

<details>
<summary><strong>Production configuration</strong></summary>

Set the following variables in the Vercel project’s Production environment. Redeploy after changing them.

| Variable | Source |
| --- | --- |
| `ADMIN_USERNAME` | Username chosen during local setup |
| `ADMIN_PASSWORD_HASH` | Complete salted scrypt value from the local `.env` |
| `JWT_SECRET` | A fresh secret generated from 32 random bytes |
| `GITHUB_TOKEN` | Fine-grained token limited to this repository with Contents read and write permission |

Online sessions last eight hours. Use **Restore browser draft** in the same browser to resume editing. Export a private backup before clearing browser storage or rotating the session secret.

</details>

<details>
<summary><strong>Local editing and manual releases</strong></summary>

Keep the editor on loopback. The local username and password hash live in `.env`. Local drafts, revision history and staged uploads live in `.local/`. Both are ignored by Git. To reset local credentials, stop the server and rerun `npm run setup`.

**Build locally** updates the source content, selected media and local `web/` export. Local history is independent of GitHub. Check the latest changes on `main` before releasing from another computer.

For a manual release, update the version in **Site settings**, run `npm run build`, inspect the diff and open a pull request. Check the Vercel preview before merging. Production builds from source. The generated `web/` directory stays local.

</details>

<details>
<summary><strong>Version history and recovery</strong></summary>

For a content rollback, choose **History & backups → Load history**. Restore a revision, preview it and publish when ready.

| Milestone | Source |
| --- | --- |
| Original portfolio | [e18cd67](https://github.com/dsdipu/portfolioV2/tree/e18cd67a7de056a42fd59136194c076d1f48ee3f) |
| Academic redesign and mentorship | [f7f8179](https://github.com/dsdipu/portfolioV2/tree/f7f817914de411fb319c5209ebd3e55f562d06f4) |
| Expanded profile | [80ca54c](https://github.com/dsdipu/portfolioV2/tree/80ca54c1259c946da1b1b284c0d1909c9126f784) |
| v4.0.0 | [9145d99](https://github.com/dsdipu/portfolioV2/tree/9145d99a13737bdbb3bf48ad45a6315f2324f183) |
| v4.1.0 · MentraLink and local studio | [Pull request #2](https://github.com/dsdipu/portfolioV2/pull/2) |
| v4.2.0 · Online studio | [Pull request #3](https://github.com/dsdipu/portfolioV2/pull/3) |

Inspect the original design in a separate directory with `git worktree add --detach ../portfolio-review e18cd67`. To undo a merged release, run `git revert -m 1 MERGE_SHA` on a separate branch, replacing `MERGE_SHA` with the merge commit. Check older contact details and login links before redeploying.

[Browse the full commit history](https://github.com/dsdipu/portfolioV2/commits/main/)

</details>

---

<p align="center">
  <strong>Dipankar Sarkar</strong><br>
  <a href="https://dsdipu.vercel.app/">Portfolio</a> ·
  <a href="https://github.com/dsdipu">GitHub</a> ·
  <a href="https://www.linkedin.com/in/dsdipu/">LinkedIn</a> ·
  <a href="https://dsdipu.vercel.app/#contact">Get in touch</a>
</p>


Public profile links are maintained in [developer-profile](https://github.com/dsdipu/developer-profile/blob/main/profile.json). Local destinations remain available offline. The previous developer-links.json is retained for older sites.
