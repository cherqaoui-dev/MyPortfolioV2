import { escapeHtml as e } from '../content.mjs'
import { icon } from './icons.mjs'
import { external, isLink } from './layout.mjs'

const section = (id, title, body) => `<section class="section" id="${id}" aria-labelledby="${id}-title">
<h2 class="heading" id="${id}-title">${e(title)}</h2>
${body}
</section>`

const list = (items = [], className) =>
  `<ul class="${className}">${items.map((i) => `<li>${e(i)}</li>`).join('')}</ul>`

function projectLinks(project) {
  const links = [
    [project.external, `${project.title}: live demo`, 'external'],
    [project.github, `${project.title}: source on GitHub`, 'github'],
  ].filter(([url]) => isLink(url))
  if (!links.length) return ''
  return `<ul class="project-links">${links.map(([url, label, name]) => `<li>${external(url, label, icon(name))}</li>`).join('')}</ul>`
}

const hero = ({ hero }, { contact }) => `<section class="hero" id="hero">
<p class="greeting">Hi, my name is</p>
<h1>${e(hero.name)}</h1>
<p class="slogan">${e(hero.slogan)}</p>
<div class="hero-text">${hero.html}</div>
<a class="btn hero-cta" href="mailto:${e(contact.email)}">get in touch</a>
</section>`

const about = ({ about }, config, picture) =>
  section(
    'about',
    about.title,
    `<div class="about">
<div class="about-text">
${about.html}
${list(about.skills, 'skills')}
</div>
<div class="about-photo"><div class="frame">${picture('avatar', about, about.avatar, {
      alt: config.site.name,
      sizes: '300px',
    })}</div></div>
</div>`
  )

function jobs({ jobs }) {
  const tabs = jobs
    .map((j, i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="job-${i}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${e(j.company)}</button>`)
    .join('')
  const panels = jobs
    .map((j, i) => `<article class="job${i === 0 ? ' is-active' : ''}" id="job-${i}">
<h3>${e(j.title)} <span class="company">@ ${e(j.company)}</span></h3>
<p class="dates">${e(j.startDate)} - ${e(j.endDate)}</p>
${list(j.tasks, 'tasks')}
</article>`)
    .join('\n')
  return section(
    'jobs',
    "where i've worked",
    `<div class="jobs">
<div class="tabs" role="tablist" aria-label="Employers">${tabs}</div>
<div class="panels">
${panels}
</div>
</div>`
  )
}

function projects({ featured, others }, config, picture) {
  const big = featured
    .map((p) => `<article class="featured">
<div class="cover">${picture(p.slug, p, p.cover, {
      alt: `Screenshot of ${p.title}`,
      sizes: '(max-width: 767px) calc(100vw - 40px), 555px',
    })}</div>
<div class="info">
<p class="type">featured project</p>
<h3>${e(p.title)}</h3>
<div class="description">${p.html}</div>
${list(p.technologies, 'tech')}
${projectLinks(p)}
</div>
</article>`)
    .join('\n')
  const cards = others
    .map((p) => `<article class="card">
<div>
<div class="card-head"><span class="folder">${icon('folder')}</span>${projectLinks(p)}</div>
<div class="card-body"><h4>${e(p.title)}</h4>${p.html}</div>
</div>
${list(p.technologies, 'card-tech')}
</article>`)
    .join('\n')
  return section(
    'projects',
    'some things i’ve built',
    `<div class="projects">
<div class="featured-list">
${big}
</div>
<h3 class="cards-title">Other Noteworthy Projects</h3>
<div class="cards" id="cards">
${cards}
</div>
<button class="btn show-more" type="button" aria-controls="cards" hidden>show more</button>
</div>`
  )
}

const contactSection = ({ contact }, { contact: c }) =>
  section(
    'contact',
    'get in touch',
    `<div class="contact">
<div class="message">${contact.html}</div>
<a class="btn" href="mailto:${e(c.email)}">say hello</a>
</div>`
  )

export const home = (content, config, picture) =>
  [
    hero(content, config),
    about(content, config, picture),
    jobs(content),
    projects(content, config, picture),
    contactSection(content, config),
  ].join('\n')

export const notFound = () => `<div class="not-found">
<h1>404</h1>
<h2>Page Not Found</h2>
<a class="btn" href="/">Go Home</a>
</div>`

export function homeHead({ content, config, images }) {
  const { site, socialLinks, contact } = config
  const url = `${site.url}/`
  const current = content.jobs.find((j) => j.endDate === 'Present' && j.company !== 'Freelance')
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url,
    name: site.title,
    mainEntity: {
      '@type': 'Person',
      name: site.name,
      jobTitle: site.jobTitle,
      description: site.description,
      url,
      image: `${site.url}${images.avatar}`,
      email: `mailto:${contact.email}`,
      address: { '@type': 'PostalAddress', addressLocality: site.city, addressCountry: site.country },
      alumniOf: { '@type': 'CollegeOrUniversity', name: site.education },
      ...(current && { worksFor: { '@type': 'Organization', name: current.company } }),
      knowsAbout: content.about.skills,
      sameAs: Object.values(socialLinks).filter(isLink),
    },
  }
  const meta = (key, name, value) => `<meta ${key}="${name}" content="${e(value)}">`
  return [
    `<title>${e(site.title)}</title>`,
    meta('name', 'description', site.description),
    meta('name', 'author', site.name),
    `<link rel="canonical" href="${e(url)}">`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', site.name),
    meta('property', 'og:locale', site.locale),
    meta('property', 'og:url', url),
    meta('property', 'og:title', site.title),
    meta('property', 'og:description', site.description),
    meta('property', 'og:image', `${site.url}${images.share}`),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', site.title),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:creator', site.twitterUsername),
    meta('name', 'twitter:title', site.title),
    meta('name', 'twitter:description', site.description),
    meta('name', 'twitter:image', `${site.url}${images.share}`),
    `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`,
  ].join('\n')
}
