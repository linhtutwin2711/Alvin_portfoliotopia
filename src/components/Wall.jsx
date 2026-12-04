import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { reduceMotion } from '../utils.js'

var typeNames = { web: 'Web', uiux: 'UI/UX', devops: 'DevOps', robotics: 'Robotics', mobile: 'Mobile', design: 'Design' }

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n))
}
// like % but never negative
function mod(a, b) {
  return ((a % b) + b) % b
}
function easeOut(t) {
  return 1 - Math.pow(1 - t, 3)
}

// work out how big the cells are and how many we need to cover the screen
function measure(w, h) {
  var cw
  var ch
  if (w < 700) {
    cw = w * 0.74
    ch = cw * 1.08
  } else {
    cw = clamp(w / 4.4, 240, 420)
    ch = cw * 1.06
  }
  return { cw: Math.round(cw), ch: Math.round(ch), cols: Math.ceil(w / cw) + 4, rows: Math.ceil(h / ch) + 4 }
}

// The big wall on the Home page: my projects as tiles on a curved wall that never ends.
//   - drag it (mouse or finger), and it keeps gliding when you let go
//   - move the mouse towards an edge and the wall slowly turns that way
//   - when nobody is touching it, it drifts by itself
//   - tiles near the edges tilt away, so the flat grid looks like it is wrapped around you
// There are only a few projects, so they repeat across the wall.
//   list - the projects to show (from data.js)
//   go   - true when the opening animation should start
function Wall({ list, go }) {
  var root = useRef(null)
  var slots = useRef([])
  var pan = useRef({ ox: 0, oy: 0, vx: 0, vy: 0 })
  var introStart = useRef(0)

  var [grid, setGrid] = useState({ cw: 330, ch: 350, cols: 9, rows: 6, lowI: -5, lowJ: -3 })
  // the loop below reads the grid that is on screen right now
  var gridRef = useRef(grid)
  useLayoutEffect(function () {
    gridRef.current = grid
  })

  var n = list.length

  useEffect(function () {
    if (!go) {
      return
    }
    var el = root.current
    if (introStart.current === 0) {
      introStart.current = performance.now()
    }
    var hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    var p = pan.current
    var frame = 0
    var w = el.clientWidth
    var h = el.clientHeight

    // mouse and finger
    var mouse = { x: 0, y: 0, inside: false }
    var drag = { on: false, id: -1, lastX: 0, lastY: 0, moved: 0 }

    function onDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) {
        return
      }
      drag.on = true
      drag.id = e.pointerId
      drag.lastX = e.clientX
      drag.lastY = e.clientY
      drag.moved = 0
      p.vx = 0
      p.vy = 0
      el.classList.add('dragging')
    }
    function onMove(e) {
      var box = el.getBoundingClientRect()
      mouse.x = e.clientX - box.left
      mouse.y = e.clientY - box.top
      mouse.inside = mouse.x >= 0 && mouse.x <= w && mouse.y >= 0 && mouse.y <= h
      if (!drag.on || e.pointerId !== drag.id) {
        return
      }
      var dx = e.clientX - drag.lastX
      var dy = e.clientY - drag.lastY
      drag.lastX = e.clientX
      drag.lastY = e.clientY
      drag.moved = drag.moved + Math.abs(dx) + Math.abs(dy)
      // a finger can only move the wall sideways (up and down scrolls the page)
      if (e.pointerType === 'touch') {
        dy = 0
      }
      p.ox = p.ox + dx
      p.oy = p.oy + dy
      // remember the speed, so the wall keeps gliding after you let go
      p.vx = p.vx * 0.5 + dx * 0.5
      p.vy = p.vy * 0.5 + dy * 0.5
    }
    function onUp(e) {
      if (e.pointerId === drag.id) {
        drag.on = false
        el.classList.remove('dragging')
      }
    }
    // a drag should not open the tile you let go on
    function onClickCapture(e) {
      if (drag.moved > 6) {
        e.preventDefault()
        e.stopPropagation()
        drag.moved = 0
      }
    }
    function onLeave() {
      mouse.inside = false
    }
    function onResize() {
      w = el.clientWidth
      h = el.clientHeight
    }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    el.addEventListener('click', onClickCapture, true)
    el.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', onResize)

    function tick(now) {
      frame = requestAnimationFrame(tick)

      // do nothing while the wall is scrolled out of view
      var rect = el.getBoundingClientRect()
      if (rect.bottom < -50 || rect.top > window.innerHeight + 50) {
        return
      }

      var g = gridRef.current
      var want = measure(w, h)
      var lowI = Math.floor((-p.ox - w / 2 - want.cw / 2) / want.cw) - 1
      var lowJ = Math.floor((-p.oy - h / 2 - want.ch / 2) / want.ch) - 1
      if (want.cw !== g.cw || want.ch !== g.ch || want.cols !== g.cols || want.rows !== g.rows || lowI !== g.lowI || lowJ !== g.lowJ) {
        setGrid({ cw: want.cw, ch: want.ch, cols: want.cols, rows: want.rows, lowI: lowI, lowJ: lowJ })
      }
      el.style.setProperty('--cw', g.cw + 'px')
      el.style.setProperty('--ch', g.ch + 'px')

      // where should the wall be heading when nobody is dragging it?
      if (!drag.on) {
        var tx = 0
        var ty = 0
        if (!reduceMotion) {
          tx = -0.28
          ty = -0.16
          if (hasMouse && mouse.inside) {
            // move the mouse towards an edge and the wall turns that way (the middle is a calm zone)
            var mx = (mouse.x - w / 2) / (w / 2)
            var my = (mouse.y - h / 2) / (h / 2)
            tx = 0
            ty = 0
            if (Math.abs(mx) > 0.35) {
              tx = -(mx > 0 ? 1 : -1) * (Math.abs(mx) - 0.35) * 2.6
            }
            if (Math.abs(my) > 0.35) {
              ty = -(my > 0 ? 1 : -1) * (Math.abs(my) - 0.35) * 2.2
            }
          }
        }
        p.vx = p.vx + (tx - p.vx) * 0.035
        p.vy = p.vy + (ty - p.vy) * 0.035
        p.ox = p.ox + p.vx
        p.oy = p.oy + p.vy
      }

      var t = now - introStart.current
      var cols = g.cols
      var rows = g.rows
      var count = cols * rows
      var span = Math.min(w, 1400)
      for (var s = 0; s < count; s++) {
        var tile = slots.current[s]
        if (!tile) {
          continue
        }
        var a = s % cols
        var b = Math.floor(s / cols)
        var i = a + cols * Math.ceil((g.lowI - a) / cols)
        var j = b + rows * Math.ceil((g.lowJ - b) / rows)

        // where the cell is on the screen (cell 0,0 starts in the middle)
        var x = w / 2 + p.ox + i * g.cw - g.cw / 2
        var y = h / 2 + p.oy + j * g.ch - g.ch / 2
        var cx = x + g.cw / 2
        var cy = y + g.ch / 2
        var nx = (cx - w / 2) / (w / 2)
        var ny = (cy - h / 2) / (h / 2)

        // the curve: tiles far from the middle turn and sink back
        var ry = clamp(nx, -1.4, 1.4) * 22
        var rx = -clamp(ny, -1.4, 1.4) * 17
        var z = -(nx * nx + ny * ny) * 90

        // opening animation: tiles pop in from the middle outwards
        var dist = Math.sqrt((cx - w / 2) * (cx - w / 2) + (cy - h / 2) * (cy - h / 2)) / span
        var appear = clamp((t - 150 - dist * 750) / 800, 0, 1)
        var e = easeOut(appear)
        var scale = 0.7 + 0.3 * e

        var edge = Math.max(Math.abs(nx), Math.abs(ny))
        var fade = 1 - 0.55 * clamp(edge - 0.5, 0, 1)

        tile.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(0) + 'px) rotateY(' + ry.toFixed(1) + 'deg) rotateX(' + rx.toFixed(1) + 'deg) scale(' + scale.toFixed(3) + ')'
        tile.style.opacity = (e * fade).toFixed(3)
      }
    }
    frame = requestAnimationFrame(tick)

    return function () {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      el.removeEventListener('click', onClickCapture, true)
      el.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', onResize)
    }
  }, [go])

  var tiles = []
  var total = grid.cols * grid.rows
  for (var s = 0; s < total; s++) {
    var a = s % grid.cols
    var b = Math.floor(s / grid.cols)
    var i = a + grid.cols * Math.ceil((grid.lowI - a) / grid.cols)
    var j = b + grid.rows * Math.ceil((grid.lowJ - b) / grid.rows)
    var p = list[mod(i + 2 * j, n)]

    var chips = [typeNames[p.type]]
    for (var k = 0; k < p.tools.length && chips.length < 3; k++) {
      // do not repeat the type (like Robotics twice)
      if (p.tools[k] !== typeNames[p.type]) {
        chips.push(p.tools[k])
      }
    }
    var chipEls = []
    for (var c = 0; c < chips.length; c++) {
      chipEls.push(<span key={c}>{chips[c]}</span>)
    }

    // every tool, for the hover panel
    var toolEls = []
    for (var q = 0; q < p.tools.length; q++) {
      toolEls.push(<span key={q}>{p.tools[q]}</span>)
    }

    var art
    if (p.cover) {
      art = <img src={p.cover} alt="" draggable="false" loading="lazy" />
    } else {
      art = (
        <span className={'wt-mock ' + p.color}>
          <span className="wt-dots"><i></i><i></i><i></i></span>
          <b>{p.code}</b>
        </span>
      )
    }

    tiles.push(
      <Link
        key={s}
        to={'/projects/' + p.id}
        className="wall-tile"
        draggable="false"
        aria-label={'Open project: ' + p.title}
        ref={(function (index) {
          return function (node) {
            slots.current[index] = node
          }
        })(s)}
      >
        <span className="wt-top"><span>{typeNames[p.type]}</span><span>{p.title}</span></span>
        <span className="wt-art">{art}</span>
        <span className="wt-bottom"><span className="wt-chips">{chipEls}</span><span>{p.status}</span></span>

        <span className="wt-peek">
          {p.cover ? <span className="wt-peek-media"><img src={p.cover} alt="" draggable="false" loading="lazy" /></span> : null}
          <span className="wt-peek-type">{typeNames[p.type]} · {p.status}</span>
          <b className="wt-peek-title">{p.title}</b>
          <span className="wt-peek-text">{p.overview}</span>
          <span className="wt-peek-role"><i>Role</i>{p.role}</span>
          <span className="wt-chips wt-peek-tools">{toolEls}</span>
          <span className="wt-peek-go" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
        </span>
      </Link>
    )
  }

  return (
    <div className="wall" ref={root}>
      {tiles}
    </div>
  )
}

export default Wall
