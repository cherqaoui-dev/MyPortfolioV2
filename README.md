<h1 align="center">Cherqaoui Mehdi · Portfolio</h1>

<p align="center">
  The source of <a href="https://www.cherqaoui.dev">cherqaoui.dev</a>: a fast, SEO-friendly static site<br>
  built with plain HTML, CSS and JavaScript from Markdown content.
</p>

<p align="center">
  <a href="https://app.netlify.com/"><img src="https://api.netlify.com/api/v1/badges/1963b488-7b78-48c9-9e2d-6fb5e47ab3af/deploy-status" alt="Netlify deploy status"></a>
</p>

<p align="center">
  <a href="https://www.cherqaoui.dev"><img src="static/og.jpg" alt="Cherqaoui Mehdi, Software Developer" width="720"></a>
</p>

## ✨ Features

- **No framework, no npm dependencies.** A small Node script generates the whole site.
- **Light.** About 13 KB of HTML (CSS included) and 1.2 KB of JavaScript, gzipped.
- **Optimised media.** Responsive AVIF and WebP images with JPEG fallbacks, lazy loading and preloaded fonts.
- **Search friendly.** Canonical URL, Open Graph and Twitter tags, JSON-LD, sitemap and `robots.txt`.
- **Accessible behaviour.** Keyboard support for menus and tabs, a skip link, reduced-motion support, and all content readable without JavaScript.
- **Content in Markdown.** Update jobs and projects without touching the markup.

## 🚀 Getting started

You need [Node.js](https://nodejs.org/) 18 or later. There is nothing to install.

```sh
git clone https://github.com/cherqaoui-dev/MyPortfolioV2.git
cd MyPortfolioV2
npm start
```

Then open <http://localhost:8080>.

| Command | What it does |
|---|---|
| `npm start` | Builds the site and starts the local preview |
| `npm run build` | Writes the production site to `dist/` |
| `npm run serve` | Previews the existing `dist/` folder |
| `npm run images` | Regenerates the optimised images |

There is no watch mode: after a change, stop the server and run `npm start` again.

## 📁 Project structure

```
├── content/            Markdown and source images
│   ├── hero/  about/  contact/
│   ├── jobs/
│   └── projects/       featured/ and other/
├── src/
│   ├── content.mjs     Frontmatter and Markdown reader
│   ├── templates/      Page markup and icons
│   ├── styles/         main.css (inlined at build time)
│   └── scripts/        main.js
├── static/             Fonts, optimised images, icons, resume
├── scripts/images.py   Image generator
├── site.config.mjs     Site settings
├── build.mjs           content + src + static -> dist/
└── serve.mjs           Local preview server
```

## ✏️ Editing content

### Add a job

Create `content/jobs/<name>/index.md`. Jobs are listed by `date`, newest first.

```md
---
date: '2025-01-01'
startDate: '2025'
endDate: 'Present'
company: 'Company name'
title: 'Job title'
tasks:
  - 'What you did.'
---
```

### Add a featured project

1. Create `content/projects/featured/<name>/` with an `index.md` and a `screenshot.png`.
2. Run `npm run images` and commit the new files in `static/img/`.

```md
---
number: '6'
title: 'Project name'
cover: './screenshot.png'
external: 'https://example.com'
github: '#'
technologies:
  - 'JavaScript'
---

A short description of the project.
```

### Add another project

Create `content/projects/other/<name>.md` with the same fields, without `cover`.

Projects are ordered by `number`. A link set to `#` is hidden.

### Markdown support

Frontmatter strings and lists, paragraphs and `[text](url)` links are supported. The build stops on anything else, so extend `src/content.mjs` if you need more.

## ⚙️ Configuration

`site.config.mjs` holds the title, description, site URL, contact email, social links, navigation, resumes and analytics ID.

- **Contact email:** required; the build stops without a valid address.
- **Resume:** add the PDF to `static/` and list it under `resumes`.
- **Share image:** `static/og.jpg` is a fixed file. Replace it if your name or slogan changes.
- **Analytics:** Google Tag Manager loads after the page, and not on localhost. Set `gtmId` to `''` to disable it.

`npm run images` needs Python with [Pillow](https://pypi.org/project/pillow/) 11.3 or later. It uses the `python` command.

## 🌍 Deployment

The site is set up for [Netlify](https://www.netlify.com/). `netlify.toml` sets the build command (`npm run build`) and publish directory (`dist`). Leave the base directory empty. Cache and security headers are in `static/_headers`.

## 🙏 Credits

Design by [Brittany Chiang](https://brittanychiang.com). Built by [Cherqaoui Mehdi](https://github.com/cherqaoui-dev). If you reuse this project, please keep the design credit.

## 📄 License

This repository does not currently include a license file. Fonts are subject to their own licenses: check them, or replace them, before reusing this project.
