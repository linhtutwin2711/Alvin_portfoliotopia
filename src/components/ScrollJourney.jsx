import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { reduceMotion } from '../utils.js'
import { journeyPages, journeyIndex } from '../journey.js'
import { projects } from '../data.js'

var NEED = 520        // how much "keep scrolling" it takes to fill the bar
var COVER = 450       // ms: the page blurs and dims all the way and the ring completes
var HOLD = 220        // ms: a short pause while the new page loads behind the blur
var LEAVE = 850       // ms: the blur clears and the new page comes into focus
var SEG = 44          // pixels between two dots on the right-hand rail

// Turns the 4 pages into one journey:
//  - keep scrolling past the end of a page (or past the first/last disc) and the page slowly
//    blurs and dims while a ring fills up around the name of the NEXT page
//  - when the ring is full the new page is opened behind the blur, then it clears and the
//    new page "comes into focus"
//  - scrolling up past the top of a page does the same for the PREVIOUS page
//  - stop scrolling and the ring empties and the page sharpens again, so you can change your mind
function pad2(n) {
  if (n < 10) {
    return '0' + n
  }
  return '' + n
}

function ScrollJourney() {
  var location = useLocation()
  var navigate = useNavigate()
  // on a project page (/projects/3) the "pages" are the projects, so scrolling goes to the next project
  var projectMatch = location.pathname.match(/^\/projects\/(\d+)\/?$/)
  var isProject = projectMatch !== null && Number(projectMatch[1]) >= 1 && Number(projectMatch[1]) <= projects.length
  var items = journeyPages
  var here = journeyIndex(location.pathname)
  if (isProject) {
    items = []
    for (var q = 0; q < projects.length; q++) {
      items.push({ path: '/projects/' + projects[q].id, name: projects[q].title })
    }
    here = Number(projectMatch[1]) - 1
  }

  var [fill, setFill] = useState(0)
  var [dir, setDir] = useState(1)
  var [phase, setPhase] = useState('idle')   // idle -> cover (or snap) -> leave -> idle
  var [dest, setDest] = useState({ name: '', num: '' })

  var charge = useRef(0)
  var chargeDir = useRef(1)
  var lastPush = useRef(0)
  var busyUntil = useRef(0)
  var lastScroll = useRef(0)
  var timers = useRef([])
  var jumpRef = useRef(null)
  var jumpRefPath = useRef(null)
  var landAtBottom = useRef(false)
  var lastPath = useRef(location.pathname)
  var hereRef = useRef(here)

  function later(fn, ms) {
    timers.current.push(setTimeout(fn, ms))
  }

  // ----- the focus pull (the same one plays for scrolling, for clicking and for the dots) -----
  // what do we call a page? its name and number, for the ring
  function describe(path) {
    var clean = path
    if (clean.length > 1 && clean.charAt(clean.length - 1) === '/') {
      clean = clean.slice(0, clean.length - 1)
    }
    var pm = clean.match(/^\/projects\/(\d+)$/)
    if (pm && Number(pm[1]) >= 1 && Number(pm[1]) <= projects.length) {
      return { name: projects[Number(pm[1]) - 1].title, num: pad2(Number(pm[1])), idx: Number(pm[1]) - 1, kind: 'project' }
    }
    var ji = journeyIndex(clean)
    if (ji >= 0) {
      return { name: journeyPages[ji].name, num: pad2(ji + 1), idx: ji, kind: 'page' }
    }
    if (clean === '/contact') {
      return { name: 'Contact', num: '@', idx: -1, kind: 'other' }
    }
    return { name: 'Lost', num: '?', idx: -1, kind: 'other' }
  }

  // fly to a page: blur and dim the screen, open the page behind it, then bring it into focus
  function jumpPath(path, d, atBottom) {
    if (performance.now() < busyUntil.current) {
      return
    }
    busyUntil.current = performance.now() + COVER + HOLD + LEAVE + 400
    charge.current = 0
    if (reduceMotion) {
      setFill(0)
      navigate(path)
      return
    }
    document.body.classList.add('warping')
    setDir(d)
    setDest(describe(path))
    setFill(1)
    setPhase('cover')
    // 1. the screen is blurred and dark, then the new page is put in place behind it
    later(function () {
      navigate(path)
      // coming back by scrolling: when the page has arrived we land at its bottom (see below)
      landAtBottom.current = atBottom === true
    }, COVER)
    // 2. the blur clears and the new page comes into focus
    later(function () {
      window.dispatchEvent(new Event('warpreveal'))
      setPhase('leave')
    }, COVER + HOLD)
    // 3. all done
    later(function () {
      document.body.classList.remove('warping')
      setPhase('idle')
      setFill(0)
    }, COVER + HOLD + LEAVE)
  }

  // scrolling past the end: go to page number "to" of this list
  function jump(to, d) {
    if (to < 0 || to >= items.length || to === here) {
      return
    }
    jumpPath(items[to].path, d, d < 0)
  }

  // the address changed some other way (the browser's back button, or code that calls navigate):
  // the new page is already here, so cover it straight away and bring it into focus
  useLayoutEffect(function () {
    var before = lastPath.current
    lastPath.current = location.pathname
    if (before === location.pathname || before === undefined) {
      return
    }
    if (performance.now() < busyUntil.current || reduceMotion || document.body.classList.contains('booting')) {
      return
    }
    busyUntil.current = performance.now() + HOLD + LEAVE + 300
    setDir(1)
    setDest(describe(location.pathname))
    setFill(1)
    setPhase('snap')
    document.body.classList.add('warping')
    later(function () {
      window.dispatchEvent(new Event('warpreveal'))
      setPhase('leave')
    }, HOLD)
    later(function () {
      document.body.classList.remove('warping')
      setPhase('idle')
      setFill(0)
    }, HOLD + LEAVE)
  }, [location.pathname])

  // clicking a link inside the website plays the same focus pull as scrolling
  useEffect(function () {
    function onClick(e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return
      }
      var a = e.target.closest ? e.target.closest('a') : null
      if (!a) {
        return
      }
      var href = a.getAttribute('href')
      if (!href || href.charAt(0) !== '/' || a.target === '_blank' || a.hasAttribute('download')) {
        return
      }
      var path = href.split('#')[0].split('?')[0]
      if (path === '' || path === window.location.pathname) {
        return
      }
      if (reduceMotion || document.body.classList.contains('booting')) {
        return
      }
      e.preventDefault()
      e.stopPropagation()
      var to = describe(path)
      var d = 1
      if (to.idx >= 0 && hereRef.current >= 0 && to.kind === (isProject ? 'project' : 'page') && to.idx < hereRef.current) {
        d = -1
      }
      jumpRefPath.current(path, d, false)
    }
    document.addEventListener('click', onClick, true)
    return function () {
      document.removeEventListener('click', onClick, true)
    }
  }, [isProject])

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
    jumpRefPath.current = jumpPath
    hereRef.current = here
  })

  // ----- "keep scrolling" fills the bar -----
  useEffect(function () {
    if (here < 0) {
      return
    }
    var last = items.length - 1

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
    var natural = (isProject || here === 0 || here === 1)
    function onScroll() {
      lastScroll.current = performance.now()
    }
    function atBottom() {
      return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
    }
    function onWheel(e) {
      if (document.body.classList.contains('booting') || document.body.style.overflow === 'hidden') {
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
      if (document.body.classList.contains('booting') || document.body.style.overflow === 'hidden') {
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
      if (now < busyUntil.current) {
        before = now
        frameId = requestAnimationFrame(loop)
        return
      }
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
  }, [here, isProject])

  // stop the jump if this component goes away
  useEffect(function () {
    return function () {
      for (var t = 0; t < timers.current.length; t++) {
        clearTimeout(timers.current[t])
      }
      document.body.classList.remove('warping')
    }
  }, [])

  function clickDot(e) {
    var to = Number(e.currentTarget.getAttribute('data-i'))
    if (to === here) {
      return
    }
    jumpPath(items[to].path, to > here ? 1 : -1, false)
  }

  // which page would the next push take us to? (after the last one we go back to the first)
  var last = items.length - 1
  var target = here + dir
  var wraps = false
  if (target > last) {
    target = 0
    wraps = true
  }

  // the right-hand rail: 4 dots, one for each page (not shown on a project page)
  var rail = null
  if (here >= 0 && !isProject) {
    var dots = []
    for (var i = 0; i < items.length; i++) {
      var cls = 'rail-dot'
      if (i === here) {
        cls = cls + ' here'
      }
      if (fill > 0.03 && i === target) {
        cls = cls + ' target'
      }
      dots.push(
        <button type="button" key={i} className={cls} data-i={i} onClick={clickDot}
          aria-label={'Go to ' + items[i].name} aria-current={i === here ? 'page' : undefined}>
          <span className="rail-label">{items[i].name}</span>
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

  // the focus overlay: how blurred / dark is it, and how big is the title?
  var cardPage = target
  if (cardPage < 0 || cardPage >= items.length) {
    cardPage = 0
  }
  var shownName = items[cardPage].name
  var shownNum = pad2(cardPage + 1)
  if (phase !== 'idle') {
    shownName = dest.name
    shownNum = dest.num
  }
  var blur = fill * 16
  var dim = fill * 0.78
  var ring = fill
  var titleOpacity = Math.max(0, Math.min(1, (fill - 0.12) / 0.45))
  var titleScale = 0.86 + 0.14 * fill
  var overlayStyle = {}
  var titleStyle = {}
  if (phase === 'cover' || phase === 'snap') {
    blur = 22
    dim = 0.94
    ring = 1
    titleOpacity = 1
    titleScale = 1
    if (phase === 'cover') {
      overlayStyle.transition = 'background ' + COVER + 'ms ease, backdrop-filter ' + COVER + 'ms ease, -webkit-backdrop-filter ' + COVER + 'ms ease'
      titleStyle.transition = 'transform ' + COVER + 'ms ease, opacity ' + COVER + 'ms ease'
    }
  } else if (phase === 'leave') {
    blur = 0
    dim = 0
    ring = 1
    titleOpacity = 0
    titleScale = 1.18
    overlayStyle.transition = 'background ' + LEAVE + 'ms ease, backdrop-filter ' + LEAVE + 'ms ease, -webkit-backdrop-filter ' + LEAVE + 'ms ease'
    titleStyle.transition = 'transform ' + LEAVE + 'ms ease, opacity ' + Math.round(LEAVE * 0.6) + 'ms ease'
  }
  overlayStyle.background = 'rgba(11, 16, 32, ' + dim.toFixed(3) + ')'
  overlayStyle.backdropFilter = 'blur(' + blur.toFixed(1) + 'px)'
  overlayStyle.WebkitBackdropFilter = 'blur(' + blur.toFixed(1) + 'px)'
  if (phase === 'idle' && fill < 0.01) {
    overlayStyle.visibility = 'hidden'
  }
  titleStyle.opacity = titleOpacity
  titleStyle.transform = 'scale(' + titleScale.toFixed(3) + ')'
  var RING = 2 * Math.PI * 46
  var ringClass = 'focus-ring' + (phase === 'cover' || phase === 'snap' ? ' done' : '')

  return (
    <>
      {rail}
      {(
        <div className="focus" style={overlayStyle} aria-hidden="true">
          <div className="focus-title" style={titleStyle}>
            <span className="focus-kicker">{phase !== 'idle' ? 'NOW OPENING' : (dir > 0 ? 'NEXT ' : 'PREVIOUS ') + (isProject ? 'PROJECT' : 'PAGE')}</span>
            <div className={ringClass}>
              <svg viewBox="0 0 100 100" width="132" height="132">
                <circle cx="50" cy="50" r="46" className="focus-ring-bg" />
                <circle cx="50" cy="50" r="46" className="focus-ring-fg" strokeDasharray={RING.toFixed(2)} strokeDashoffset={((1 - ring) * RING).toFixed(2)} />
              </svg>
              <span className="focus-num">{shownNum}</span>
            </div>
            <b className="focus-name">{shownName}</b>
            <span className="focus-hint">{phase !== 'idle' ? '' : (dir > 0 ? 'keep scrolling' : 'keep scrolling up')}</span>
          </div>
        </div>
      )}
    </>
  )
}

export default ScrollJourney
