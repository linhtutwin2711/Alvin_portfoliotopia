import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { pushJourney } from '../journey.js'

var typeNames = { web: 'Web', uiux: 'UI/UX', devops: 'DevOps', robotics: 'Robotics', mobile: 'Mobile', design: 'Design' }

// keep a number between 0 and the last disc
function clamp(n, max) {
  if (n < 0) { return 0 }
  if (n > max) { return max }
  return n
}

// A row of project "discs". The middle one is the active project.
// Scroll, drag, press the arrow keys or click a disc to move.
// The discs glide smoothly, so one big scroll can carry you past many discs.
function ProjectDiscs({ list }) {
  var navigate = useNavigate()
  var [active, setActive] = useState(0)
  var [hover, setHover] = useState(null)   // the disc under the mouse (its info shows without clicking)
  var stage = useRef(null)
  var track = useRef(null)
  var target = useRef(0)      // where the discs are heading (can be 2.4 = between discs)
  var shown = useRef(0)       // where the discs are right now
  var activeNow = useRef(0)   // same as `active`, but readable inside the animation loop
  var snapTimer = useRef(null)
  var dragStart = useRef(null)
  var didDrag = useRef(false)
  var edgeSince = useRef(0)   // when the discs reached the first or last disc (0 = not at an end)
  var lastIndex = list.length - 1

  // put every disc where it belongs for the current `shown` number
  var draw = useCallback(function () {
    var nodes = track.current.querySelectorAll('.disc')
    for (var i = 0; i < nodes.length; i++) {
      var d = i - shown.current
      var dist = Math.abs(d)
      var node = nodes[i]
      node.style.setProperty('--d', d.toFixed(3))
      node.style.setProperty('--a', Math.min(dist, 4.5).toFixed(3))
      node.style.zIndex = 100 - Math.round(dist * 10)
      // fade out the discs that are far away
      var fade = 1
      if (dist > 2) { fade = 1 - (dist - 2) * 1.2 }
      if (fade < 0) { fade = 0 }
      node.style.opacity = fade
      node.style.pointerEvents = fade < 0.2 ? 'none' : 'auto'
    }
    var nearest = clamp(Math.round(shown.current), lastIndex)
    if (nearest !== activeNow.current) {
      activeNow.current = nearest
      setActive(nearest)
    }
  }, [lastIndex])

  // glide: every frame, move a little closer to the target
  useLayoutEffect(function () {
    var frame = 0
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    draw()

    function loop() {
      var gap = target.current - shown.current
      if (Math.abs(gap) > 0.001) {
        if (reduce) { shown.current = target.current } else { shown.current = shown.current + gap * 0.12 }
        draw()
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return function () { cancelAnimationFrame(frame) }
  }, [draw])

  // go one disc left (-1) or right (+1) from where we are heading
  var step = useCallback(function (change) {
    target.current = clamp(Math.round(target.current) + change, lastIndex)
  }, [lastIndex])

  // mouse wheel / trackpad and keyboard arrows
  useEffect(function () {
    var el = stage.current

    function onWheel(e) {
      e.preventDefault()
      var amount = e.deltaY
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { amount = e.deltaX }
      // at the last (or first) disc, scrolling on moves to the next (or previous) page
      var pushing = (amount > 0 && target.current >= lastIndex - 0.001) || (amount < 0 && target.current <= 0.001)
      if (pushing) {
        if (edgeSince.current === 0) { edgeSince.current = performance.now() }
        // a scroll that is still gliding to the end does not count, only scrolling after a short pause
        if (performance.now() - edgeSince.current > 350) {
          if (amount > 0) { pushJourney(1, amount) } else { pushJourney(-1, -amount) }
        }
      } else {
        edgeSince.current = 0
      }
      // about 180 pixels of scrolling = one disc, so a long scroll travels far
      target.current = clamp(target.current + amount / 180, lastIndex)
      // after the scrolling stops for a moment, settle on the nearest disc
      clearTimeout(snapTimer.current)
      snapTimer.current = setTimeout(function () {
        target.current = clamp(Math.round(target.current), lastIndex)
      }, 140)
    }

    function onKey(e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { step(1) }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { step(-1) }
    }

    // passive: false lets us stop the page from scrolling while the wheel moves the discs
    el.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    return function () {
      el.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      clearTimeout(snapTimer.current)
    }
  }, [step, lastIndex])

  // dragging with a finger or the mouse: the discs follow your hand
  var startTarget = useRef(0)

  function onPointerDown(e) {
    dragStart.current = e.clientX
    startTarget.current = target.current
    didDrag.current = false
  }

  useEffect(function () {
    function onMove(e) {
      if (dragStart.current === null) { return }
      var dx = e.clientX - dragStart.current
      if (Math.abs(dx) > 6) { didDrag.current = true }
      if (didDrag.current) {
        target.current = clamp(startTarget.current - dx / 240, lastIndex)
      }
    }
    function onUp() {
      if (dragStart.current === null) { return }
      dragStart.current = null
      if (didDrag.current) {
        target.current = clamp(Math.round(target.current), lastIndex)
        // let the click that follows a drag pass by, then forget it
        setTimeout(function () { didDrag.current = false }, 60)
      }
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return function () {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [lastIndex])

  // clicking the middle disc opens it, clicking a side disc brings it to the middle
  // (each disc remembers its own number in data-index)
  function clickDisc(e) {
    var index = parseInt(e.currentTarget.getAttribute('data-index'))
    if (didDrag.current) { return }
    if (index === active) {
      navigate('/projects/' + list[index].id)
    } else {
      target.current = index
    }
  }

  // pointing at a disc shows its info, so you do not have to click it first
  function enterDisc(e) {
    setHover(parseInt(e.currentTarget.getAttribute('data-index')))
  }
  function leaveDisc() {
    setHover(null)
  }

  var discs = []
  for (var i = 0; i < list.length; i++) {
    var p = list[i]
    var d = i - active          // 0 = middle, -1 = one to the left, 1 = one to the right...
    var cls = 'disc'
    if (d === 0) { cls += ' active' }

    // (the position of each disc is set by draw(), not here)
    var faceClass = 'disc-face ' + p.color
    var faceStyle = null
    if (p.cover) {
      faceClass += ' has-cover'
      faceStyle = { backgroundImage: 'url(' + p.cover + ')' }
    }

    discs.push(
      <button className={cls} key={p.id}
        aria-label={p.title + (d === 0 ? ' (open project)' : ' (show project)')}
        data-index={i} onClick={clickDisc}
        onMouseEnter={enterDisc} onMouseLeave={leaveDisc} onFocus={enterDisc} onBlur={leaveDisc}>
        <span className={faceClass} style={faceStyle}>
          <span className="disc-label">{p.code}</span>
        </span>
        <span className="disc-hole"></span>
        <span className="disc-peek" aria-hidden="true">
          {p.cover ? <span className="wt-peek-media"><img src={p.cover} alt="" draggable="false" loading="lazy" /></span> : null}
          <span className="wt-peek-type">{typeNames[p.type]} · {p.status}</span>
          <b className="wt-peek-title">{p.title}</b>
          <span className="wt-peek-text">{p.overview}</span>
          <span className="wt-peek-role"><i>Role</i>{p.role}</span>
          <span className="wt-peek-go">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
        </span>
        {d === 0 ? (
          <svg className="ring" viewBox="0 0 100 100" aria-hidden="true">
            <path pathLength="1" d="M52 3 C80 1 98 22 97 50 C96 79 74 98 47 97 C20 96 3 76 4 49 C5 22 26 5 54 4 C60 3.5 64 4 67 6" />
          </svg>
        ) : null}
      </button>
    )
  }

  var cur = list[hover !== null ? hover : active]
  var links = [
    <Link key="open" to={'/projects/' + cur.id}>Open project</Link>
  ]
  if (cur.repo) {
    links.push(<a key="repo" href={cur.repo} target="_blank" rel="noreferrer">GitHub</a>)
  }

  return (
    <div className="pd-stage" ref={stage} onPointerDown={onPointerDown}>
      <div className="disc-track" ref={track}>{discs}</div>

      <div className="pd-info" key={cur.id} aria-live="polite">
        <h2 className="pd-title"><span>{cur.title}</span></h2>
        <dl className="pd-rows">
          <div><dt>Role</dt><dd>{cur.role}</dd></div>
          <div><dt>Status</dt><dd>{cur.status}</dd></div>
          <div><dt>Type</dt><dd>{typeNames[cur.type]}</dd></div>
          <div><dt>Tools</dt><dd>{cur.tools.join(', ')}</dd></div>
        </dl>
      </div>

      <div className="pd-bottom" key={'b' + cur.id}>
        <p>{cur.summary}</p>
        <div className="pd-links">{links}</div>
      </div>

    </div>
  )
}

export default ProjectDiscs
