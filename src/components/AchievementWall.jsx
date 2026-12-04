import { useEffect, useRef, useState } from 'react'
import { reduceMotion } from '../utils.js'
import { pushJourney } from '../journey.js'

// keeps a number between a low and a high value
function clamp(n, low, high) {
  if (n < low) { return low }
  if (n > high) { return high }
  return n
}

// how much you must scroll in one direction before the wall lets you move on to another page
var LAP = 4000

// each card is cut into this many thin strips, so it can bend like a sheet of paper
var STRIPS = 6

// the card sizes look more natural when they are not all the same (we repeat this list)
var SIZES = [1.05, 0.85, 1.15, 0.9, 1.0, 0.8, 1.1]

// a number that looks random but is always the same for the same card (from 0 to 1)
function jitter(i, salt) {
  var n = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return n - Math.floor(n)
}

// turns any number into a spot on the loop: between -size/2 and +size/2
function wrap(n, size) {
  var r = ((n % size) + size) % size
  if (r > size / 2) { r = r - size }
  return r
}

// A wall of photos floating in 3D on a dark grid (like a gallery you can drift through).
// It drifts slowly by itself. Scroll or drag to move it. Point at a card to see its name,
// click or tap a card to open the achievement it belongs to.
//   cards  - list of { src, label, itemIndex, ratio }  (one card per photo)
//   paused - true while a detail page is open (the cards fly away into the distance)
//   onOpen - called with (itemIndex, x, y) when a card is opened
function AchievementWall({ cards, paused, onOpen }) {
  var stage = useRef(null)
  var pan = useRef({ x: 0, y: 0 })        // how far the wall has moved
  var speed = useRef({ x: -0.35, y: -0.18 })
  var dragging = useRef(null)
  var moved = useRef(false)
  var hovering = useRef(false)
  var pausedNow = useRef(false)
  var spent = useRef(0)        // how much you have scrolled (forward is plus, back is minus)
  var mouse = useRef({ x: 0, y: 0 })
  var [hot, setHot] = useState(-1)       // the card under the mouse
  var [center, setCenter] = useState(0)  // the card nearest to the middle (for phones, where there is no mouse)
  var canHover = window.matchMedia('(hover: hover)').matches

  // the animation loop + mouse wheel + dragging
  useEffect(function () {
    var el = stage.current
    var scene = el.querySelector('.wl-scene')
    var nodes = el.querySelectorAll('.wl-card')
    var count = nodes.length
    var frame = 0
    var cruise = { x: -0.35, y: -0.18 }   // the slow drifting when you do nothing
    if (reduceMotion) { cruise = { x: 0, y: 0 } }
    var away = 0                           // 0 = the wall is here, 1 = flew away into the distance
    var tiltX = 0
    var tiltY = 0
    var bends = []
    var lastCenter = 0
    for (var b = 0; b < count; b++) { bends.push(0) }

    // where every card sits on the (endless) wall, and how big it is. Worked out again when the window changes size.
    var spots = []
    var tileW = 0
    var tileH = 0
    function layout() {
      var w = el.clientWidth
      var h = el.clientHeight
      var cellW = Math.max(w * 0.3, 190)
      var cellH = Math.max(h * 0.3, 170)
      var cols = 4
      var rows = Math.ceil((count + Math.floor(count / 4)) / cols)
      tileW = cellW * cols
      tileH = cellH * rows
      spots = []
      // the cards are placed one after the other, leaving an empty cell now and then so the wall can breathe
      var cell = 0
      for (var i = 0; i < count; i++) {
        if (cell > 0 && cell % 5 === 0) { cell = cell + 1 }
        var col = cell % cols
        var row = Math.floor(cell / cols)
        var ratio = parseFloat(nodes[i].getAttribute('data-ratio'))
        var size = SIZES[i % SIZES.length]
        var ch = Math.min(cellH * 1.05, (cellW * 1.05) / ratio) * size
        var cw = ch * ratio
        spots.push({
          x: (col + 0.5) * cellW - tileW / 2 + (jitter(i, 1) - 0.5) * cellW * 0.3,
          y: (row + 0.5) * cellH - tileH / 2 + (jitter(i, 2) - 0.5) * cellH * 0.3,
          cw: cw,
          ch: ch,
          spin: (jitter(i, 3) - 0.5) * 12
        })
        nodes[i].style.setProperty('--cw', cw.toFixed(1) + 'px')
        nodes[i].style.setProperty('--ch', ch.toFixed(1) + 'px')
        nodes[i].style.setProperty('--sw', (cw / STRIPS).toFixed(2) + 'px')
        cell = cell + 1
      }
    }
    layout()
    window.addEventListener('resize', layout)

    // places every card for the current position
    function draw() {
      var w = el.clientWidth
      var h = el.clientHeight

      if (dragging.current !== null) {
        speed.current.x = pan.current.x - dragging.current.lastX
        speed.current.y = pan.current.y - dragging.current.lastY
        dragging.current.lastX = pan.current.x
        dragging.current.lastY = pan.current.y
      } else {
        pan.current.x = pan.current.x + speed.current.x
        pan.current.y = pan.current.y + speed.current.y
        // the speed fades away, and settles back to the gentle drifting (which waits while the mouse is on a card)
        var wantX = cruise.x
        var wantY = cruise.y
        if (hovering.current || pausedNow.current) { wantX = 0; wantY = 0 }
        speed.current.x = speed.current.x + (wantX - speed.current.x) * 0.05
        speed.current.y = speed.current.y + (wantY - speed.current.y) * 0.05
      }

      // when a detail page opens the cards fly away, and come back when it closes
      var awayGoal = 0
      if (pausedNow.current) { awayGoal = 1 }
      away = away + (awayGoal - away) * 0.08

      // the whole wall leans a little towards the mouse
      var wantTiltY = ((mouse.current.x / w) - 0.5) * 12
      var wantTiltX = (0.5 - (mouse.current.y / h)) * 9
      tiltX = tiltX + (wantTiltX - tiltX) * 0.06
      tiltY = tiltY + (wantTiltY - tiltY) * 0.06
      scene.style.transform = 'rotateX(' + tiltX.toFixed(2) + 'deg) rotateY(' + tiltY.toFixed(2) + 'deg)'

      var nearest = 0
      var nearestDist = 99999
      for (var i = 0; i < count; i++) {
        var s = spots[i]
        var x = wrap(s.x + pan.current.x, tileW)
        var y = wrap(s.y + pan.current.y, tileH)
        var nx = x / (w / 2)       // -1 = left edge of the screen, +1 = right edge
        var ny = y / (h / 2)
        // how far from the middle (the far cards get blurred, dark and small, to look deeper)
        var r = Math.sqrt(nx * nx * 0.7 + ny * ny)
        var depth = clamp(r - 0.55, 0, 1)
        // cards near the edge of the loop fade out, so you never see one jump from one side to the other
        var fade = clamp((0.94 - Math.abs(x) / (tileW / 2)) / 0.2, 0, 1) * clamp((0.94 - Math.abs(y) / (tileH / 2)) / 0.2, 0, 1)
        fade = fade * (1 - away)

        var scale = (1 - depth * 0.3) * (1 - away * 0.6)
        var z = -depth * 260 - away * 900
        var rotY = -nx * 30
        var rotX = ny * 22
        var card = nodes[i]
        card.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateX(' + rotX.toFixed(2) + 'deg) rotateY(' + rotY.toFixed(2) + 'deg) rotateZ(' + s.spin.toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')'
        card.style.opacity = fade.toFixed(3)
        card.style.filter = 'blur(' + (depth * 7).toFixed(1) + 'px) brightness(' + (1 - depth * 0.55).toFixed(2) + ')'
        card.style.zIndex = Math.round(1000 - depth * 400 + (i % 3))
        if (fade < 0.2) {
          card.style.pointerEvents = 'none'
        } else {
          card.style.pointerEvents = 'auto'
        }

        // the card bends more while the wall moves fast (like paper in the wind)
        var want = clamp(speed.current.x * 6 + speed.current.y * 2 - nx * 10, -34, 34)
        bends[i] = bends[i] + (want - bends[i]) * 0.12
        card.style.setProperty('--b', (bends[i] / STRIPS).toFixed(2) + 'deg')

        var dist = Math.abs(nx) + Math.abs(ny)
        if (dist < nearestDist) { nearestDist = dist; nearest = i }
      }
      if (nearest !== lastCenter) {
        lastCenter = nearest
        setCenter(nearest)
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)

    function onWheel(e) {
      e.preventDefault()
      // every bit of scrolling adds speed, so a long scroll keeps the wall moving for a while
      var amount = e.deltaY + e.deltaX
      speed.current.y = clamp(speed.current.y - e.deltaY * 0.08, -40, 40)
      speed.current.x = clamp(speed.current.x - e.deltaX * 0.08, -40, 40)
      // the wall never ends, so after a lot of scrolling the next push moves you to another page
      spent.current = clamp(spent.current + amount, -LAP - 1500, LAP + 1500)
      if (spent.current > LAP && amount > 0) { pushJourney(1, amount) }
      if (spent.current < -LAP && amount < 0) { pushJourney(-1, -amount) }
    }

    function onDown(e) {
      dragging.current = { x: e.clientX, y: e.clientY, startX: pan.current.x, startY: pan.current.y, lastX: pan.current.x, lastY: pan.current.y }
      moved.current = false
    }

    function onMove(e) {
      mouse.current.x = e.clientX
      mouse.current.y = e.clientY
      if (dragging.current === null) { return }
      var dx = e.clientX - dragging.current.x
      var dy = e.clientY - dragging.current.y
      if (Math.abs(dx) + Math.abs(dy) > 6) { moved.current = true }
      if (moved.current) {
        pan.current.x = dragging.current.startX + dx
        pan.current.y = dragging.current.startY + dy
      }
    }

    function onUp() {
      if (dragging.current === null) { return }
      dragging.current = null     // it keeps moving with the speed of your hand
      // the click that comes right after a drag is ignored; after a moment, clicks work again
      setTimeout(function () {
        moved.current = false
      }, 60)
    }

    // passive: false lets us stop the page from scrolling while the wheel moves the wall
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return function () {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', layout)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [cards])

  // arrow keys nudge the wall (not while a detail page is open)
  useEffect(function () {
    pausedNow.current = paused
    if (paused) { return }
    function onKey(e) {
      if (e.key === 'ArrowRight') { speed.current.x = speed.current.x - 14 }
      if (e.key === 'ArrowLeft') { speed.current.x = speed.current.x + 14 }
      if (e.key === 'ArrowDown') { speed.current.y = speed.current.y - 14 }
      if (e.key === 'ArrowUp') { speed.current.y = speed.current.y + 14 }
    }
    window.addEventListener('keydown', onKey)
    return function () {
      window.removeEventListener('keydown', onKey)
    }
  }, [paused])

  // clicking (or tapping) any card opens its achievement
  function clickCard(e) {
    if (moved.current) { return }
    var index = parseInt(e.currentTarget.getAttribute('data-index'))
    var box = e.currentTarget.getBoundingClientRect()
    onOpen(cards[index].itemIndex, box.left + box.width / 2, box.top + box.height / 2)
  }

  function enterCard(e) {
    if (moved.current || dragging.current !== null) { return }
    hovering.current = true
    setHot(parseInt(e.currentTarget.getAttribute('data-index')))
  }
  function leaveCard() {
    hovering.current = false
    setHot(-1)
  }

  var list = []
  for (var i = 0; i < cards.length; i++) {
    var c = cards[i]
    // the card is built from thin strips, each one inside the one before it, so turning them a little makes a curve
    var strips = null
    for (var s = STRIPS - 1; s >= 0; s--) {
      var cls = 'wl-s'
      if (s === 0) { cls += ' first' }
      if (s === STRIPS - 1) { cls += ' last' }
      strips = (
        <span className={cls} style={{ '--i': s }}>
          <img src={c.src} alt="" draggable="false" loading="lazy" />
          {strips}
        </span>
      )
    }
    list.push(
      <button className={hot === i ? 'wl-card hot' : 'wl-card'} key={i} data-index={i} data-ratio={c.ratio} data-cursor="OPEN"
        aria-label={c.label + ' (open)'}
        onClick={clickCard} onMouseEnter={enterCard} onMouseLeave={leaveCard} onFocus={enterCard} onBlur={leaveCard}>
        <span className="wl-bend">{strips}</span>
      </button>
    )
  }

  // the label at the bottom: the card under the mouse (or, on a phone, the one in the middle)
  var shown = hot
  if (shown < 0 && !canHover) { shown = center }
  var chip = null
  if (shown >= 0 && !paused) {
    chip = (
      <div className="wl-chip" key={shown} aria-live="polite">
        <img src={cards[shown].src} alt="" />
        {cards[shown].label}
      </div>
    )
  }

  return (
    <div className={hot >= 0 ? 'wl-stage has-hot' : 'wl-stage'} ref={stage}>
      <div className="wl-scene">{list}</div>
      {chip}
    </div>
  )
}

export default AchievementWall
