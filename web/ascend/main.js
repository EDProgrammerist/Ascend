import { mountPhone, scene, ramp, reduceMotion } from '/shared/motion.js'
import '/shared/launch.js'

const $ = (selector) => document.querySelector(selector)
let glasses = 4
const toggles = [$('#walk'), $('#read')]
function update() {
  const total =
    toggles.filter((b) => b.getAttribute('aria-pressed') === 'true').length + (glasses === 6 ? 1 : 0)
  $('#total').textContent = total + ' of 3 done'
  $('.track div').style.transform = 'scaleX(' + total / 3 + ')'
  sample.classList.toggle('complete', total === 3)
  $('#glasses').textContent = glasses + ' / 6 glasses'
  $('#water').classList.toggle('done', glasses === 6)
  $('#plus').disabled = glasses === 6
  $('#minus').disabled = glasses === 0
}

for (const toggle of toggles)
  toggle.onclick = () => {
    toggle.setAttribute('aria-pressed', String(toggle.getAttribute('aria-pressed') !== 'true'))
    update()
  }
$('#plus').onclick = () => {
  glasses++
  update()
}
$('#minus').onclick = () => {
  glasses--
  update()
}
$('#reset').onclick = () => {
  glasses = 4
  $('#walk').setAttribute('aria-pressed', 'true')
  $('#read').setAttribute('aria-pressed', 'false')
  update()
}

const video = $('video')
const control = $('#play')
const reduced = reduceMotion
let visible = false
let play = !reduced.matches
function syncVideo() {
  if (visible && play && !document.hidden) video.play().catch(() => {})
  else video.pause()
}
function label() {
  control.setAttribute('aria-label', video.paused ? 'Play animation' : 'Pause animation')
  control
    .querySelector('path')
    .setAttribute('d', video.paused ? 'M6 4v16l14-8z' : 'M6 4h4v16H6zM14 4h4v16h-4z')
}
video.addEventListener('play', label)
video.addEventListener('pause', label)
control.onclick = () => {
  play = video.paused
  syncVideo()
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  syncVideo()
}).observe(video)
document.addEventListener('visibilitychange', syncVideo)
reduced.addEventListener('change', () => {
  play = !reduced.matches
  syncVideo()
})

const phone = $('.phone')
const pose = mountPhone(phone)
const handset = phone.querySelector('.handset')
const plush = $('.plush')
const heart = plush.querySelector('.heart')
const rays = phone.querySelector('.rays')
const compact = matchMedia('(max-width:780px)')

// Reuse the exact three journal rows from the Today screenshot. Each fragment
// starts flush with the glass, leaving a paper-colored recess as it lifts.
const rows = [1158, 1348, 1538].map((y) => {
  const row = document.createElement('div')
  row.className = 'journal-row'
  row.setAttribute('aria-hidden', 'true')
  row.style.top = 1.67 + (96.66 * y) / 1887 + '%'
  row.style.backgroundPosition = 'center ' + (100 * y) / (1887 - 165) + '%'
  const seat = document.createElement('span')
  seat.className = 'row-seat'
  seat.setAttribute('aria-hidden', 'true')
  seat.style.top = row.style.top
  handset.append(seat, row)
  return { seat, row }
})
scene(
  $('.meadow'),
  ({ still, top, height, x, y, arrival }) => {
    const mobile = compact.matches
    const fraction = still ? 0 : -top / height
    const turn = ramp(0.01, mobile ? 0.53 : 0.42, fraction)
    const travel = turn * (1 - ramp(0.56, 0.88, fraction))
    const lift = ramp(0.025, mobile ? 0.4 : 0.33, fraction)
    const shift = mobile ? 1.2 : 2.2
    pose({
      yaw: still ? 0 : -9 + turn * 31 + x * 7 + arrival * 43,
      pitch: still ? 0 : 2 - y * 2 + turn * 0.8 + arrival * 9,
      roll: -turn * 10 - arrival * 8,
      up: 6 * arrival + travel * shift,
      across: -turn * (mobile ? 6 : 7) + x * 1.6 + arrival * 7,
      scale: 1 + turn * 0.035 - arrival * 0.095,
      light: -40 + turn * 90 + x * 24 + arrival * 95,
    })
    rows.forEach(({ seat, row }, i) => {
      const out = ramp(i * 0.035, 0.93 + i * 0.035, lift)
      const depth = (mobile ? 33 : 48) + [0, 13, 4][i]
      seat.style.opacity = row.style.opacity = String(ramp(0, 0.08, out))
      row.style.transform =
        'translate3d(' +
        out * (mobile ? 1 : 4) +
        '%,' +
        out * (5.5 - i * 10) +
        '%,' +
        (0.25 + out * depth) +
        'cqw) rotateY(' +
        -out * 14 +
        'deg) scale(' +
        (1 - out * 0.072) +
        ')'
    })
    plush.style.transform =
      'translate3d(' + (-travel * 10 - x * 2) + '%,' + (-travel * 1.8 - y * 0.7) + '%,0)'
    heart.style.transform =
      'translate3d(' + x * 25 + '%,' + (-travel * 165 + y * 12) + '%,0) rotate(' + (-20 + turn * 22) + 'deg)'
    rays.style.opacity = String(1 - lift)
  },
  { pointer: true, intro: 800 },
)

const sample = $('.checkins')
const reward = heart.cloneNode(true)
reward.removeAttribute('style')
reward.setAttribute('class', 'finished-heart')
$('.progress').append(reward)
scene(sample, ({ still, top, height }) => {
  // Tip the example onto the page as it reaches reading height.
  const amount = still ? 0 : 1 - ramp(0, Math.min(innerHeight * 0.41, height * 0.88), innerHeight - top)
  sample.style.transform =
    amount > 0
      ? 'perspective(1250px) rotateX(' +
        amount * 19 +
        'deg) rotateY(' +
        amount * 8 +
        'deg) scale(' +
        (1 - amount * 0.07) +
        ')'
      : ''
})
