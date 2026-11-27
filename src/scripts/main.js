(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector)
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)]
  const root = document.documentElement

  // Header: shrink after 60px, hide when scrolling down, show when scrolling up
  const header = $('.header')
  let lastY = window.scrollY
  const onScroll = () => {
    const y = Math.max(window.scrollY, 0)
    header.classList.toggle('is-scrolled', y > 0)
    header.classList.toggle('is-compact', y >= 60)
    if (y < 60 || y < lastY) header.classList.remove('is-hidden')
    else if (y > 60 && y > lastY) header.classList.add('is-hidden')
    lastY = y
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  // Resume dropdown: hover, click and keyboard
  const resume = $('.resume')
  const toggle = $('.resume-toggle')
  const setResume = (open) => {
    resume.classList.toggle('is-open', open)
    toggle.setAttribute('aria-expanded', open)
  }
  resume.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && setResume(true))
  resume.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && setResume(false))
  toggle.addEventListener('click', (e) => {
    // A mouse click must not close the menu that hovering has just opened
    setResume(e.pointerType === 'mouse' || !resume.classList.contains('is-open'))
  })
  resume.addEventListener('focusout', (e) => resume.contains(e.relatedTarget) || setResume(false))
  document.addEventListener('click', (e) => resume.contains(e.target) || setResume(false))

  // Mobile menu
  const burger = $('.burger')
  const sideNav = $('.side-nav')
  const behind = $$('.main, .footer, .brand, .skip')
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open)
    burger.setAttribute('aria-expanded', open)
    behind.forEach((el) => (el.inert = open))
  }
  burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')))
  sideNav.addEventListener('click', (e) => e.target.closest('a') && setMenu(false))
  window.matchMedia('(min-width: 768px)').addEventListener('change', (e) => e.matches && setMenu(false))

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    if (root.classList.contains('menu-open')) {
      setMenu(false)
      burger.focus()
    }
    if (resume.classList.contains('is-open')) {
      if (resume.contains(document.activeElement)) toggle.focus()
      setResume(false)
    }
  })

  // Experience tabs
  const tabs = $$('[role="tab"]')
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')))
  const select = (index) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', i === index)
      tab.tabIndex = i === index ? 0 : -1
      panels[i].classList.toggle('is-active', i === index)
    })
  }
  tabs.forEach((tab, i) => {
    panels[i].setAttribute('role', 'tabpanel')
    panels[i].setAttribute('aria-labelledby', tab.id)
    panels[i].tabIndex = 0
    tab.addEventListener('click', () => select(i))
    tab.addEventListener('keydown', (e) => {
      const next = {
        ArrowDown: i + 1, ArrowRight: i + 1,
        ArrowUp: i - 1, ArrowLeft: i - 1,
        Home: 0, End: tabs.length - 1,
      }[e.key]
      if (next === undefined) return
      e.preventDefault()
      const index = (next + tabs.length) % tabs.length
      select(index)
      tabs[index].focus()
    })
  })

  // Other projects: show 6, then 3 more per click
  const more = $('.show-more')
  if (more) {
    const cards = $$('.card')
    const MIN = 6
    let count = MIN
    const render = () => {
      cards.forEach((card, i) => (card.hidden = i >= count))
      const all = count >= cards.length
      more.textContent = all ? 'show less' : 'show more'
      more.setAttribute('aria-expanded', all)
    }
    more.hidden = cards.length <= MIN
    more.addEventListener('click', () => {
      count = count >= cards.length ? MIN : count + 3
      render()
    })
    render()
  }
})()
