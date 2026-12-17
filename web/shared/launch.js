import { stores } from './stores.js'

const name = document.body.dataset.name
const destinations = stores[name.toLowerCase()]
const platforms = {
  ios: { store: 'App Store', device: 'iPhone', badge: 'apple-badge.svg' },
  android: { store: 'Google Play', device: 'Android', badge: 'google-play.png' },
}
export const icon = (path, size = 22) =>
  '<svg width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  path +
  '"/></svg>'
const close =
  '<button type="button" class="close" data-close aria-label="Close">' +
  icon('M6 6l12 12 M6 18 18 6') +
  '</button>'
const summary = 'A daily habit tracker and private journal.'
const demoHint = 'Use a sample PIN. Your demo journal stays in this browser.'
const arrow = icon('M5 12h14m-6-6 6 6-6 6', 21)
document.body.insertAdjacentHTML(
  'beforeend',
  '<dialog id="install" class="install" aria-labelledby="install-title">' +
    close +
    '<img class="app-icon" src="/media/icon.webp" width="86" height="86" alt="">' +
    '<h2 id="install-title"></h2><p class="app-description">' +
    summary +
    '</p>' +
    '<div class="badges"></div><p class="availability"></p>' +
    '<button class="action" data-demo>Open ' +
    name +
    ' demo ' +
    arrow +
    '</button>' +
    '<p class="hint">' +
    demoHint +
    '</p></dialog>' +
    '<dialog id="demo" class="demo" aria-labelledby="demo-name">' +
    '<header><img class="app-icon" src="/media/icon.webp" alt="" width="27" height="27">' +
    '<strong id="demo-name">' +
    name +
    ' demo</strong><a href="/app/" aria-label="Open demo in a new tab" title="Open in a new tab" target="_blank" rel="noopener">' +
    icon('M13 5h6v6M19 5 9 15m0-10H5v14h14v-4', 19) +
    '</a>' +
    close +
    '</header></dialog>',
)
const install = document.querySelector('#install')
const demo = document.querySelector('#demo')

for (const list of document.querySelectorAll('.badges')) {
  for (const [key, p] of Object.entries(platforms)) {
    const link = document.createElement(destinations[key] ? 'a' : 'button')
    link.className = 'badge ' + key
    if (destinations[key]) {
      link.href = destinations[key]
      link.setAttribute('aria-label', 'Install ' + name + ' on ' + p.device + ' via ' + p.store)
    } else {
      link.setAttribute('aria-label', 'Preview ' + name + ' for ' + p.device + ' · ' + p.store)
      link.type = 'button'
      link.dataset.store = key
      link.setAttribute('aria-haspopup', 'dialog')
    }
    link.innerHTML = '<img alt="" src="/shared/' + p.badge + '">'
    list.append(link)
  }
}

// Keep focus and the scroll position of the originating page across dialog changes.
let opener
export function openDialog(next) {
  const active = document.querySelector('dialog[open]')
  if (!active) opener = document.activeElement
  if (active === next) return
  if (active) active.close()
  next.showModal()
  next.scrollTop = 0
}
for (const d of document.querySelectorAll('dialog')) {
  d.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) opener?.focus({ preventScroll: true })
  })
  d.addEventListener('click', (e) => {
    if (e.target !== d) return
    const r = d.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close()
  })
}
function showInstall(platform) {
  const p = platforms[platform]
  const title = install.querySelector('h2')
  title.textContent = p ? name + ' for ' + p.device : 'Get ' + name
  install.querySelector('.app-description').textContent = p ? p.store + ' preview' : summary
  install.querySelector('.badges').hidden = !!p
  const availability = install.querySelector('.availability')
  availability.textContent = p
    ? 'The ' + p.store + ' listing isn’t live yet. Try the app here without installing anything.'
    : ''
  availability.hidden = !p
  openDialog(install)
  install.querySelector(p ? '[data-demo]' : '.badge').focus({ preventScroll: true })
}
function showDemo() {
  const frame = document.createElement('iframe')
  frame.title = name + ' local app demo'
  // An iframe has its own keyboard event stream. Preserve the app's
  // own sheets and let Escape dismiss the outer preview otherwise.
  frame.addEventListener('load', () => {
    const doc = frame.contentDocument
    doc?.addEventListener('keydown', (event) => {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        doc.querySelector('[aria-modal="true"],dialog[open]')
      )
        return
      event.preventDefault()
      demo.close()
    })
  })
  frame.src = '/app/'
  demo.append(frame)
  openDialog(demo)
  demo.querySelector('.close').focus()
}
demo.addEventListener('close', () => demo.querySelector('iframe')?.remove())

const menu = document.querySelector('.menu')
const nav = document.querySelector('#main-nav')
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
  nav.classList.toggle('expanded', open)
  if (open) nav.querySelector('a').focus({ preventScroll: true })
}
document.addEventListener('click', (event) => {
  const target = event.target.closest('button,a')
  if (target === menu) return setMenu(menu.getAttribute('aria-expanded') !== 'true')
  if (nav.classList.contains('expanded')) {
    setMenu(false)
    if (target && nav.contains(target)) menu.focus()
  }
  if (!target) return
  if (target.matches('[data-install],[data-store]')) showInstall(target.dataset.store)
  else if (target.hasAttribute('data-demo')) showDemo()
  else if (target.hasAttribute('data-close')) target.closest('dialog').close()
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('expanded')) {
    setMenu(false)
    menu.focus()
  }
})
matchMedia('(max-width:780px)').addEventListener('change', () => setMenu(false))
document.addEventListener('focusin', (e) => {
  if (nav.classList.contains('expanded') && !nav.contains(e.target) && menu !== e.target) setMenu(false)
})
