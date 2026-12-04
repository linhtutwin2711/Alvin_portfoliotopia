import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { reduceMotion } from '../utils.js'
import { pushJourney } from '../journey.js'

// keeps a number between a low and a high value
function clamp(n, low, high) {
  if (n < low) { return low }
  if (n > high) { return high }
  return n
}

// how much you must scroll in one direction before the spiral lets you move on to another page
var LAP = 4000

// turns any number into a spot on the loop: between -size/2 and +size/2
// (0 = in front, negative = just before it, positive = just after it)
function wrap(n, size) {
  var r = ((n % size) + size) % size
  if (r > size / 2) { r = r - size }
  return r
}

// Achievements floating on an endless spiral (a vortex of cards turning towards you).
// It spins slowly by itself. Scroll, drag or use the arrow keys to spin it faster.
// Click or tap any card to open it.
//   items  - the list of achievements
//   paused - true while a detail page is open (the spiral stops and keys do nothing)
//   onOpen - called with (index, x, y) when a card is opened
function AchievementSpiral({ items, paused, onOpen }) {
  var stage = useRef(null)
  var pos = useRef(0)          // how far the spiral has turned (any number, it never stops growing)
  var speed = useRef(0)        // how fast it is turning right now (cards per frame)
  var goal = useRef(null)      // when you click a card, the place we glide to
  var dragging = useRef(null)
  var moved = useRef(false)
  var hovering = useRef(false)
  var pausedNow = useRef(false)
  var spent = useRef(0)        // how much you have scrolled (forward is plus, back is minus)
  var [focus, setFocus] = useState(0)
  var [peek, setPeek] = useState(null)   // the card under the mouse: which one, and where to show its details

  // how many cards sit on one full turn of the spiral (we repeat the list to have enough)
  var per = items.length
  var slots = per
  while (slots < 20) { slots = slots + per }

  // the animation loop + mouse wheel + dragging
  useEffect(function () {
    var el = stage.current
    var cards = el.querySelectorAll('.sp-card')
    var count = cards.length
    var frame = 0
    var lastFocus = 0
    var lastPos = 0
    var cruise = 0.004           // the slow turning when you do nothing
    if (reduceMotion) { cruise = 0 }

    // places every card on the spiral for the current position
    function draw() {
      if (dragging.current !== null) {
        // the hand moves it, we only watch how fast
        speed.current = clamp(pos.current - lastPos, -0.4, 0.4)
      } else if (goal.current !== null) {
        var gap = goal.current - pos.current
        pos.current = pos.current + gap * 0.1
        speed.current = 0
        if (Math.abs(gap) < 0.002) {
          pos.current = goal.current
          goal.current = null
        }
      } else {
        pos.current = pos.current + speed.current
        // slowly return to the gentle turning (a bit slower while the mouse is on a card)
        var want = cruise
        if (hovering.current || pausedNow.current) { want = 0 }
        speed.current = speed.current + (want - speed.current) * 0.04
      }
      lastPos = pos.current

      var w = el.clientWidth
      var h = el.clientHeight
      var small = Math.min(w, h)

      for (var i = 0; i < count; i++) {
        // t = how far this card is along the spiral: 0 = in front, 1, 2, 3... = further away,
        // negative = it already flew past us. It wraps round, so the spiral never ends.
        var t = wrap(i - pos.current, count)
        // each card sits a little further round the circle, and a little further back
        var angle = t * 0.95 + Math.PI
        var x = -t * w * 0.03 + Math.cos(angle) * Math.min(w * 0.3, 460)
        var y = t * h * 0.035 - h * 0.03 + Math.sin(angle) * Math.min(h * 0.28, small * 0.32)
        var z = -t * 70
        // fade the cards that flew past us, and the ones far away at the back
        var fade = clamp((t + 3.5) / 2.5, 0, 1) * clamp((8.5 - t) / 4, 0, 1)

        var card = cards[i]
        card.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateX(' + ((y / h) * 30).toFixed(2) + 'deg) rotateY(' + ((-x / w) * 45).toFixed(2) + 'deg) rotateZ(' + (Math.sin(angle) * 6).toFixed(2) + 'deg)'
        card.style.opacity = fade.toFixed(3)
        card.style.zIndex = Math.round(1000 - t * 10)
        if (fade < 0.2) {
          card.style.pointerEvents = 'none'
        } else {
          card.style.pointerEvents = 'auto'
        }
      }

      // which card is closest to the front? (for the label at the bottom)
      var nearest = ((Math.round(pos.current) % count) + count) % count
      if (nearest !== lastFocus) {
        lastFocus = nearest
        setFocus(nearest)
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)

    function onWheel(e) {
      e.preventDefault()
      goal.current = null
      // every bit of scrolling adds speed, so a long scroll keeps spinning for a while
      var amount = e.deltaY + e.deltaX
      speed.current = clamp(speed.current + amount / 1600, -0.4, 0.4)
      // the spiral never ends, so after a lot of scrolling the next push moves you to another page
      spent.current = clamp(spent.current + amount, -LAP - 1500, LAP + 1500)
      if (spent.current > LAP && amount > 0) { pushJourney(1, amount) }
      if (spent.current < -LAP && amount < 0) { pushJourney(-1, -amount) }
    }

    function onDown(e) {
      goal.current = null
      dragging.current = { x: e.clientX, start: pos.current }
      moved.current = false
    }

    function onMove(e) {
      if (dragging.current === null) { return }
      var dx = e.clientX - dragging.current.x
      if (Math.abs(dx) > 6) { moved.current = true }
      if (moved.current) {
        pos.current = dragging.current.start - dx / 200
      }
    }

    function onUp() {
      if (dragging.current === null) { return }
      dragging.current = null     // it keeps spinning with the speed of your hand
      // the click that comes right after a drag is ignored; after a moment, clicks work again
      setTimeout(function () {
        moved.current = false
      }, 60)
    }

    // is the mouse on a card? (then the spiral waits so you can click it)
    function onOver(e) {
      hovering.current = e.target.closest('.sp-card') !== null
    }

    // passive: false lets us stop the page from scrolling while the wheel spins the spiral
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('mouseover', onOver)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return function () {
      cancelAnimationFrame(frame)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('mouseover', onOver)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [slots])

  // arrow keys (not while a detail page is open)
  useEffect(function () {
    pausedNow.current = paused
    if (paused) { return }
    function onKey(e) {
      var base = Math.round(pos.current)
      if (goal.current !== null) { base = Math.round(goal.current) }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        goal.current = base + 1
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        goal.current = base - 1
      }
    }
    window.addEventListener('keydown', onKey)
    return function () {
      window.removeEventListener('keydown', onKey)
    }
  }, [paused])

  // clicking (or tapping) any card opens it
  function clickCard(e) {
    if (moved.current) { return }
    var slot = parseInt(e.currentTarget.getAttribute('data-index'))
    var box = e.currentTarget.getBoundingClientRect()
    onOpen(slot % per, box.left + box.width / 2, box.top + box.height / 2)
  }

  // pointing at a card shows what is inside it, so you do not have to click it first
  function enterCard(e) {
    if (moved.current || dragging.current !== null) { return }
    var box = e.currentTarget.getBoundingClientRect()
    var slot = parseInt(e.currentTarget.getAttribute('data-index'))
    var width = 300
    var height = 190
    var left = clamp(box.left + box.width / 2 - width / 2, 12, window.innerWidth - width - 12)
    var top = box.bottom + 14
    // no room below the card? then show it above
    if (top + height > window.innerHeight - 12) { top = Math.max(12, box.top - height - 14) }
    setPeek({ index: slot % per, left: left, top: top })
  }
  function leaveCard() {
    setPeek(null)
  }

  var cards = []
  for (var i = 0; i < slots; i++) {
    var item = items[i % per]
    var cls = 'sp-card ' + item.color
    if (item.state === 'locked') { cls += ' locked' }
    if (item.photos.length > 0) { cls += ' photo' }
    cards.push(
      <button className={cls} key={i} data-index={i} data-cursor="OPEN"
        aria-label={item.title + ' (open)'}
        onClick={clickCard} onMouseEnter={enterCard} onMouseLeave={leaveCard} onFocus={enterCard} onBlur={leaveCard}>
        {item.photos.length > 0 ? (
          <img className="sp-photo" src={item.photos[0].src} alt="" draggable="false" />
        ) : (
          <span className="sp-art">
            <span className="sp-dot one"></span>
            <span className="sp-dot two"></span>
            <span className="sp-star"></span>
          </span>
        )}
        <span className="sp-big">{item.big}</span>
        <span className="sp-kick">{item.kicker}</span>
      </button>
    )
  }

  var cur = items[focus % per]

  var peekBox = null
  if (peek !== null && !paused) {
    var hot = items[peek.index]
    var hotState = 'Earned'
    if (hot.state === 'now') { hotState = 'In progress' }
    if (hot.state === 'locked') { hotState = 'Not unlocked yet' }
    peekBox = createPortal(
      <div className={'sp-peek ' + hot.color} style={{ left: peek.left + 'px', top: peek.top + 'px' }} key={peek.index}>
        <span className="sp-peek-tag">{hot.type} · {hotState}</span>
        <b>{hot.title}</b>
        <span className="sp-peek-text">{hot.text}</span>
        {hot.photos.length > 0 ? <span className="sp-peek-meta">{hot.photos.length} photos inside</span> : null}
        <span className="sp-peek-go">Click to open <span>→</span></span>
      </div>,
      document.body
    )
  }

  return (
    <div className="sp-stage" ref={stage}>
      <div className="sp-scene">{cards}</div>

      <div className="sp-chip" key={focus % per} aria-live="polite">
        <span className={'sp-swatch ' + cur.color}></span>
        {cur.title}
      </div>
      {peekBox}
    </div>
  )
}

export default AchievementSpiral
