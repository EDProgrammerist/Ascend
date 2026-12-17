// Scroll sampling is local to each scene. No scroll locking, wheel handlers
// or global animation loop. The same pose is reached in both directions.
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const finePointer = matchMedia('(hover: hover) and (pointer: fine)')
export const clamp = (n) => Math.min(1, Math.max(0, n))
export const ramp = (a, b, value) => {
  const t = clamp((value - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export function scene(element, draw, { pointer = false, intro = 0 } = {}) {
  let inside = false,
    frame = 0,
    last = 0,
    start
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0
  const reduced = () => reduceMotion.matches
  function request() {
    if (inside && !document.hidden && !frame && !reduced()) frame = requestAnimationFrame(render)
  }
  function render(now) {
    frame = 0
    const { top, height, bottom } = element.getBoundingClientRect()
    if (!inside || reduced() || document.hidden || bottom < 0 || top > innerHeight) return
    if (start === undefined) start = now
    const enter = intro ? clamp((now - start) / intro) : 1
    const delta = 1 - Math.exp(-Math.min(48, now - last) / 92)
    last = now
    x += (targetX - x) * delta
    y += (targetY - y) * delta
    const moving = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002
    if (!moving) {
      x = targetX
      y = targetY
    }
    draw({ top, height, bottom, x, y, arrival: (1 - enter) ** 3 })
    if (moving || enter < 1) request()
  }
  function reset() {
    cancelAnimationFrame(frame)
    frame = 0
    x = y = targetX = targetY = 0
    if (reduced()) {
      start = -1e5
      draw({ still: true, x: 0, y: 0, arrival: 0 })
    } else request()
  }
  if (pointer) {
    element.addEventListener(
      'pointermove',
      (e) => {
        if (!inside || reduced() || !finePointer.matches || e.pointerType === 'touch') return
        const r = element.getBoundingClientRect()
        targetX = 2 * clamp((e.clientX - r.left) / r.width) - 1
        targetY = 2 * clamp((e.clientY - r.top) / r.height) - 1
        request()
      },
      { passive: true },
    )
    element.addEventListener('pointerleave', () => {
      targetX = targetY = 0
      request()
    })
  }
  new IntersectionObserver(
    ([item]) => {
      inside = item.isIntersecting
      if (inside) request()
      else {
        x = y = targetX = targetY = 0
      }
    },
    { rootMargin: '20px' },
  ).observe(element)
  new ResizeObserver(request).observe(element)
  addEventListener('scroll', request, { passive: true })
  addEventListener('resize', request)
  document.addEventListener('visibilitychange', reset)
  reduceMotion.addEventListener('change', reset)
  if (reduced()) reset()
}

// A physical phone is a stack of a rounded metal rim, glass and screen.
// Use the existing screenshot as the front face, including its real UI.
export function mountPhone(el) {
  const face = el.querySelector('.device')
  const rig = document.createElement('div')
  rig.className = 'handset'
  const optics = document.createElement('div')
  optics.className = 'optics'
  face.before(optics)
  optics.append(rig)
  const rim = document.createElement('div')
  rim.className = 'rim'
  rim.setAttribute('aria-hidden', 'true')
  // The bevel at each end catches light, with satin metal between them.
  const shades = [
    '#dacfc5',
    '#938981',
    '#756c64',
    '#b1a59a',
    '#c4b9b0',
    '#c9beb5',
    '#c6bab0',
    '#bfb3a9',
    '#b6aba0',
    '#b3a69b',
    '#a29589',
    '#72655a',
    '#cec0b6',
    '#958575',
    '#54483e',
  ]
  shades.forEach((color, i) => {
    const slice = document.createElement('span')
    slice.style.backgroundColor = color
    slice.style.transform = 'translateZ(-' + (i + 1) * 0.64 + 'cqw)'
    rim.append(slice)
  })
  rig.append(rim, face)
  const sheen = document.createElement('div')
  sheen.className = 'glass'
  sheen.setAttribute('aria-hidden', 'true')
  const highlight = document.createElement('span')
  sheen.append(highlight)
  face.append(sheen)
  el.classList.add('mounted')
  return ({ yaw = 0, pitch = 0, roll = 0, up = 0, across = 0, scale = 1, light = 0 }) => {
    rig.style.transform =
      'perspective(390cqw) translate3d(' +
      across +
      '%,' +
      up +
      '%,0) rotateZ(' +
      roll +
      'deg) rotateY(' +
      yaw +
      'deg) rotateX(' +
      pitch +
      'deg) scale(' +
      scale +
      ')'
    highlight.style.transform = 'translate3d(' + light + '%,0,0)'
  }
}
