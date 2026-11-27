# Portfolio (static)

Static version of the portfolio: HTML, CSS and a little JavaScript, built from Markdown with no npm dependencies.

## Before the first build

Set `contact.email` in `site.config.mjs`. The build stops until it is set.

## Use

    npm start          # build, then preview at http://localhost:8080
    npm run build      # write the site to dist/

Node 18 or later. Opening dist/index.html directly from disk will not work, because asset paths start with "/".

## Edit

| What | Where |
|---|---|
| Text, jobs, projects | `content/` |
| Title, description, email, links, resumes, GTM ID | `site.config.mjs` |
| Design | `src/styles/main.css` |
| Behaviour | `src/scripts/main.js` |
| Markup | `src/templates/` |

Content supports frontmatter strings and lists, paragraphs and `[text](url)` links. The build stops on other Markdown.

New or changed images: run `npm run images` (needs Python with Pillow 11.3 or later for AVIF) and commit `static/img/`.

The share image (`static/og.jpg`) is a fixed file. Replace it if your name or slogan changes.

## Deploy (Netlify)

`netlify.toml` provides the build command and publish directory. Leave the base directory empty.

## Analytics

Google Tag Manager (`GTM-KSXWG3XQ`) loads after the page load event, and not on localhost.

## Fonts

The SF Mono file's embedded licence limits it to Apple-branded applications. Consider replacing it with an openly licensed monospace font. Also confirm you hold a web licence for Calibre.
