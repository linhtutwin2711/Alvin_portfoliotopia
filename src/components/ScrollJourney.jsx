import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { reduceMotion } from '../utils.js'
import { journeyPages, journeyIndex } from '../journey.js'

var NEED = 520        // how much "keep scrolling" it takes to fill the bar
var RUSH = 650        // ms: the stars rush past
var HOLD = 220        // ms: a short pause on the dark screen while the new page loads
var OPEN = 850        // ms: the circle opens and shows the new page
var SEG = 44          // pixels between two dots on the right-hand rail

// Turns the 5 pages into one journey:
//  - keep scrolling past the end of a page (or past the first/last disc) and a bar fills up
//  - when it is full, a "warp jump" flies you to the next page: stars rush out of the middle,
//    the screen goes dark, then a circle opens on the new page
//  - scrolling up past the top of a page flies you back (the stars rush the other way)
function ScrollJourney() {
  var location = useLocation()
  var navigate = useNavigate()
  var here = journeyIndex(location.pathname)

  var [fill, setFill] = useState(0)
  var [dir, setDir] = useState(1)
  var [info, setInfo] = useState(null)

  var charge = useRef(0)
  var chargeDir = useRef(1)
  var lastPush = useRef(0)
  var busyUntil = useRef(0)
  var lastScroll = useRef(0)
  var canvas = useRef(null)
  var warp = useRef(null)
  var warpFrame = useRef(0)
  var stars = useRef([])
  var jumpRef = useRef(null)
  var landAtBottom = useRef(false)

  // 160 stars for the jump: each has an angle, a starting distance and a speed
  useEffect(function () {
    for (var s = 0; s < 160; s++) {
      stars.current.push({ ang: Math.random() * Math.PI * 2, r0: Math.random(), sp: 0.6 + Math.random() * 0.9, coral: Math.random() > 0.7 })
    }
  }, [])

  // ----- the warp jump -----
  function drawStreaks(ctx, cx, cy, maxR, forward, move, lenScale, alpha, width) {
    for (var i = 0; i < stars.current.length; i++) {
      var st = stars.current[i]
      var head
      var tail
      var len = (0.03 + 0.3 * lenScale) * maxR * st.sp
      if (forward) {
        head = st.r0 * maxR * 0.05 + move * maxR * 1.25 * st.sp
        tail = Math.max(0, head - len)
      } else {
        head = Math.max(0, (1 - move) * maxR * 1.25 * st.sp) + st.r0 * maxR * 0.03
        tail = head + len
      }
      var dx = Math.cos(st.ang)
      var dy = Math.sin(st.ang)
      ctx.strokeStyle = st.coral ? 'rgba(255, 159, 122, ' + alpha.toFixed(3) + ')' : 'rgba(244, 246, 255, ' + alpha.toFixed(3) + ')'
      ctx.lineWidth = width
      ctx.beginPath()
      ctx.moveTo(cx + dx * tail, cy + dy * tail)
      ctx.lineTo(cx + dx * head, cy + dy * head)
      ctx.stroke()
    }
  }

  function frame(now) {
    var w = warp.current
    var cv = canvas.current
    if (!w || !cv) {
      return
    }
    var ctx = cv.getContext('2d')
    var cx = cv.width / 2
    var cy = cv.height / 2
    var maxR = Math.sqrt(cx * cx + cy * cy)
    var t = Math.max(0, now - w.t0)  // (the first frame can be a hair early)
    ctx.clearRect(0, 0, cv.width, cv.height)

    if (t < RUSH) {
      // 1. the stars rush faster and faster, the page fades to night
      var p = t / RUSH
      var p3 = Math.pow(p, 2.2)
      ctx.fillStyle = 'rgba(11, 16, 32, ' + Math.min(1, p * 1.5).toFixed(3) + ')'
      ctx.fillRect(0, 0, cv.width, cv.height)
      drawStreaks(ctx, cx, cy, maxR, w.dir > 0, p3, p3, 0.35 + p * 0.65, 1 + p3 * 2.5)
      var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.4 * p3 + 1)
      glow.addColorStop(0, 'rgba(255, 235, 225, ' + (p3 * 0.95).toFixed(3) + ')')
      glow.addColorStop(1, 'rgba(255, 159, 122, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, cv.width, cv.height)
    } else {
      // 2. the new page is put in place while the screen is dark
      if (!w.navigated) {
        w.navigated = true
        navigate(journeyPages[w.to].path)
        // coming back: when the page has arrived we land at its bottom (see below)
        landAtBottom.current = w.dir < 0
      }
      var q = (t - RUSH - HOLD) / OPEN
      ctx.fillStyle = '#0B1020'
      ctx.fillRect(0, 0, cv.width, cv.height)
      if (q < 0) {
        q = 0
      } else if (!w.revealed) {
        w.revealed = true
        window.dispatchEvent(new Event('warpreveal'))
      }
      if (q > 1) {
        q = 1
      }
      var slow = 1 - Math.pow(1 - q, 3)
      // the stars slow down and fade
      drawStreaks(ctx, cx, cy, maxR, w.dir > 0, 1 + 0.2 * slow, 1 - q, (1 - q) * 0.9, 2.5 - q)
      if (q > 0) {
        // a circle opens in the middle (soft edge) and shows the new page
        var radius = slow * maxR * 1.15 + 1
        ctx.globalCompositeOperation = 'destination-out'
        var hole = ctx.createRadialGradient(cx, cy, radius * 0.78, cx, cy, radius)
        hole.addColorStop(0, 'rgba(0, 0, 0, 1)')
        hole.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = hole
        ctx.fillRect(0, 0, cv.width, cv.height)
        ctx.globalCompositeOperation = 'source-over'
        ctx.strokeStyle = 'rgba(255, 159, 122, ' + (1 - q).toFixed(3) + ')'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(cx, cy, radius * 0.9, 0, Math.PI * 2)
        ctx.stroke()
      }
      if (t > RUSH + HOLD + OPEN) {
        ctx.clearRect(0, 0, cv.width, cv.height)
        warp.current = null
        document.body.classList.remove('warping')
        setInfo(null)
        return
      }
    }
    warpFrame.current = requestAnimationFrame(frame)
  }

  function jump(to, d) {
    if (to < 0 || to >= journeyPages.length || to === here) {
      return
    }
    busyUntil.current = performance.now() + RUSH + HOLD + OPEN + 600
    charge.current = 0
    setFill(0)
    if (reduceMotion) {
      navigate(journeyPages[to].path)
      return
    }
    var cv = canvas.current
    cv.width = window.innerWidth
    cv.height = window.innerHeight
    document.body.classList.add('warping')
    warp.current = { t0: performance.now(), dir: d, to: to, navigated: false, revealed: false }
    setInfo({ name: journeyPages[to].name, num: '0' + (to + 1), key: performance.now() })
    cancelAnimationFrame(warpFrame.current)
    warpFrame.current = requestAnimationFrame(frame)
  }

  // when we fly back to a page, start at its bottom (the app scrolls to the top first, so we wait a moment)
  useEffect(function () {
    if (!landAtBottom.current) {
      return
    }
    landAtBottom.current = false
    var timer = setTimeout(function () {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
    }, 80)
    return function () {
      clearTimeout(timer)
    }
  }, [location.pathname])

  // (the effects below always call the newest version of jump)
  useEffect(function () {
    jumpRef.current = jump
  })

  // ----- "keep scrolling" fills the bar -----
  useEffect(function () {
    if (here < 0) {
      return
    }
    var last = journeyPages.length - 1

    // where would we go? (after the last page we go back to the first one)
    function destination(d) {
      var to = here + d
      if (to > last) {
        return 0
      }
      return to
    }

    function addPush(d, amount) {
      var now = performance.now()
      if (now < busyUntil.current) {
        return
      }
      var to = destination(d)
      if (to < 0) {
        return
      }
      if (d !== chargeDir.current) {
        charge.current = 0
        chargeDir.current = d
        setDir(d)
      }
      charge.current = charge.current + Math.min(Math.abs(amount), 160)
      lastPush.current = now
      if (charge.current >= NEED) {
        jumpRef.current(to, d)
      }
    }

    // pages that have their own scrolling (discs, spiral) tell us here
    function onPush(e) {
      addPush(e.detail.dir, e.detail.amount)
    }

    // normal pages: scrolling past the very bottom or the very top
    var natural = (here === 0 || here === 1 || here === 4)
    function onScroll() {
      lastScroll.current = performance.now()
    }
    function atBottom() {
      return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
    }
    function onWheel(e) {
      if (document.body.classList.contains('booting')) {
        return
      }
      if (e.target.closest && e.target.closest('textarea, select, input')) {
        return
      }
      // a scroll that is still gliding down to the bottom does not count, only a new push does
      var calm = performance.now() - lastScroll.current > 220
      if (e.deltaY > 0 && atBottom()) {
        if (calm) {
          addPush(1, e.deltaY)
        }
      } else if (e.deltaY < 0 && window.scrollY <= 0) {
        if (calm) {
          addPush(-1, -e.deltaY)
        }
      } else if (Math.abs(e.deltaY) > 1) {
        charge.current = 0
      }
    }

    // phones: dragging a finger past the end
    var touchY = 0
    function onTouchStart(e) {
      touchY = e.touches[0].clientY
    }
    function onTouchMove(e) {
      if (document.body.classList.contains('booting')) {
        return
      }
      var y = e.touches[0].clientY
      var moved = touchY - y
      touchY = y
      var calm = performance.now() - lastScroll.current > 220
      if (moved > 0 && atBottom() && calm) {
        addPush(1, moved * 2.2)
      } else if (moved < 0 && window.scrollY <= 0 && calm) {
        addPush(-1, -moved * 2.2)
      }
    }

    // the bar slowly empties when you stop scrolling
    var frameId = 0
    var before = performance.now()
    var shown = 0
    function loop(now) {
      var dt = now - before
      before = now
      if (charge.current > 0 && now - lastPush.current > 260) {
        charge.current = Math.max(0, charge.current - NEED * 0.0012 * dt)
      }
      var f = Math.min(1, charge.current / NEED)
      if (Math.abs(f - shown) > 0.004 || (f === 0 && shown !== 0)) {
        shown = f
        setFill(f)
      }
      frameId = requestAnimationFrame(loop)
    }
    frameId = requestAnimationFrame(loop)

    window.addEventListener('journeypush', onPush)
    if (natural) {
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('wheel', onWheel, { passive: true })
      window.addEventListener('touchstart', onTouchStart, { passive: true })
      window.addEventListener('touchmove', onTouchMove, { passive: true })
    }
    return function () {
      cancelAnimationFrame(frameId)
      window.removeEventListener('journeypush', onPush)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
    }
  }, [here])

  // stop the jump if this component goes away
  useEffect(function () {
    return function () {
      cancelAnimationFrame(warpFrame.current)
      document.body.classList.remove('warping')
    }
  }, [])

  function clickDot(e) {
    var to = Number(e.currentTarget.getAttribute('data-i'))
    if (to > here) {
      jump(to, 1)
    } else {
      jump(to, -1)
    }
  }

  // the right-hand rail: 5 dots, one for each page
  var rail = null
  if (here >= 0) {
    var last = journeyPages.length - 1
    var target = here + dir
    var wraps = false
    if (target > last) {
      target = 0
      wraps = true
    }
    var dots = []
    for (var i = 0; i < journeyPages.length; i++) {
      var cls = 'rail-dot'
      if (i === here) {
        cls = cls + ' here'
      }
      if (fill > 0.03 && i === target) {
        cls = cls + ' target'
      }
      dots.push(
        <button type="button" key={i} className={cls} data-i={i} onClick={clickDot}
          aria-label={'Go to ' + journeyPages[i].name} aria-current={i === here ? 'page' : undefined}>
          <span className="rail-label">{journeyPages[i].name}</span>
        </button>
      )
    }
    // the line that grows from your dot towards the next page
    var lineTop = 5 + here * SEG
    var lineHeight = fill * SEG
    if (wraps) {
      lineHeight = fill * SEG * last
      lineTop = 5 + last * SEG - lineHeight
    } else if (dir < 0) {
      lineTop = 5 + here * SEG - lineHeight
    }
    rail = (
      <nav className="rail" aria-label="Pages (keep scrolling to travel)">
        <div className="rail-list">
          <i className="rail-fill" style={{ top: lineTop + 'px', height: lineHeight + 'px' }}></i>
          {dots}
        </div>
      </nav>
    )
  }

  return (
    <>
      {rail}
      <canvas className={info ? 'warp on' : 'warp'} ref={canvas} aria-hidden="true"></canvas>
      {info ? (
        <div className="warp-title" key={info.key} aria-hidden="true">
          <span>{info.num} / 05</span>
          <b>{info.name}</b>
        </div>
      ) : null}
    </>
  )
}

export default ScrollJourney
