export default {
  site: {
    title: 'Cherqaoui Mehdi | Software Developer',
    name: 'Cherqaoui Mehdi',
    jobTitle: 'Software Developer',
    description:
      'Cherqaoui Mehdi is a software developer based in Casablanca, Morocco who specializes in developing (and occasionally designing) exceptional, high-quality websites and applications.',
    url: 'https://www.cherqaoui.dev',
    twitterUsername: '@__void____',
    githubRepository: 'https://github.com/cherqaoui-dev/MyPortfolioV2',
    locale: 'en_US',
    lang: 'en',
    // Google Tag Manager container. Set to '' to disable analytics.
    gtmId: 'GTM-KSXWG3XQ',
    city: 'Casablanca',
    country: 'MA',
    education: 'FST Faculté des sciences et techniques',
  },
  contact: {
    // REQUIRED: put your public contact address between the quotes.
    // (The CONTACT_EMAIL environment variable also works.)
    email: process.env.CONTACT_EMAIL || 'cherqaoui.elmehdi@gmail.com',
  },
  // A link set to '#' or '' is hidden.
  socialLinks: {
    linkedin: 'https://linkedin.com/in/cherqaoui-dev',
    codepen: 'https://codepen.io/cherqaoui-dev',
    github: 'https://github.com/cherqaoui-dev',
    twitter: 'https://x.com/cherqaouidev',
    facebook: 'https://www.facebook.com/meddiiiiii',
    instagram: '#',
  },
  navLinks: [
    { name: 'About', anchor: 'about' },
    { name: 'Experience', anchor: 'jobs' },
    { name: 'Work', anchor: 'projects' },
    { name: 'Contact', anchor: 'contact' },
  ],
  // Put the PDF in static/ and add a line here to list another language.
  resumes: [{ label: 'french', file: 'CV-Cherqaoui-Mehdi-FR.pdf' }],
}
