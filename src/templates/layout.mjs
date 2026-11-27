import { escapeHtml as e } from '../content.mjs'
import { icon } from './icons.mjs'

export const isLink = (url) => Boolean(url) && url !== '#'

export const external = (url, label, body) =>
  `<a href="${e(url)}" target="_blank" rel="noopener" aria-label="${e(label)}">${body}</a>`

// Loads Google Tag Manager after the page has loaded so it does not compete
// with rendering. Local previews are not tracked.
function tagManager(id) {
  if (!id) return { head: '', body: '' }
  if (!/^GTM-[A-Z0-9]+$/.test(id)) throw new Error(`Invalid GTM container ID: ${id}`)
  return {
    head: `<script>(function(w,d,i){if(/^(localhost|127\\.0\\.0\\.1|\\[::1\\])$/.test(location.hostname))return;w.dataLayer=w.dataLayer||[];w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});function l(){var s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+i;d.head.appendChild(s)}d.readyState==='complete'?l():w.addEventListener('load',l,{once:true})})(window,document,'${id}')</script>`,
    body: `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${id}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>`,
  }
}

function header(config, home) {
  const href = (anchor) => `${home ? '' : '/'}#${anchor}`
  const resume = (r) => `href="/${e(r.file)}" target="_blank" rel="noopener"`
  const items = config.navLinks.map((l) => `<li><a href="${href(l.anchor)}">${e(l.name)}</a></li>`).join('')
  const sideItems = config.navLinks.map((l) => `<a class="side-link" href="${href(l.anchor)}"><span>${e(l.name)}</span></a>`).join('')

  return `<header class="header">
<a class="brand" href="${home ? '#' : '/'}" aria-label="${e(config.site.name)}, home">${icon('brand')}</a>
<nav class="nav" aria-label="Main">
<ul>${items}</ul>
<div class="resume">
<button class="btn resume-toggle" type="button" aria-expanded="false" aria-controls="resume-menu">resume</button>
<ul class="resume-menu" id="resume-menu">${config.resumes.map((r) => `<li><a ${resume(r)}>${e(r.label)}</a></li>`).join('')}</ul>
</div>
</nav>
<button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="side-nav"><span></span></button>
<div class="side-nav" id="side-nav">
<nav aria-label="Mobile">${sideItems}${config.resumes.map((r) => `<a class="btn side-resume" ${resume(r)}>${e(r.label)} resume</a>`).join('')}</nav>
</div>
</header>`
}

function sidebars(config) {
  const names = { linkedin: 'LinkedIn', codepen: 'CodePen', github: 'GitHub', twitter: 'Twitter', facebook: 'Facebook', instagram: 'Instagram' }
  const social = Object.entries(config.socialLinks)
    .filter(([, url]) => isLink(url))
    .map(([key, url]) => `<li>${external(url, names[key] ?? key, icon(key))}</li>`)
    .join('')
  return `<aside class="sidebar sidebar-left" aria-label="Social links"><ul>${social}</ul></aside>
<aside class="sidebar sidebar-right" aria-label="Email"><a class="v-email" href="mailto:${e(config.contact.email)}">${e(config.contact.email)}</a></aside>`
}

export function page({ config, assets, head, main, home = false, footer = false }) {
  const gtm = tagManager(config.site.gtmId)
  const preload = assets.preload
    .map(([url, type]) => `<link rel="preload" href="${url}" as="font" type="${type}" crossorigin>`)
    .join('\n')
  return `<!doctype html>
<html lang="${config.site.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head}
${preload}
<style>${assets.css}</style>
<script>document.documentElement.classList.add('js')</script>
<script src="${assets.js}" defer></script>
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#0a192f">
${gtm.head}
</head>
<body>
${gtm.body}
<a class="skip" href="#content">Skip to content</a>
<div class="layout">
${header(config, home)}
${sidebars(config)}
<main class="main" id="content">
${main}
</main>
${footer ? `<footer class="footer"><a href="${e(config.site.githubRepository)}" target="_blank" rel="noopener">Designed by Brittany Chiang<br>Built by ${e(config.site.name)}</a></footer>` : ''}
</div>
</body>
</html>
`
}
