import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { reduceMotion } from '../utils.js'

var typeNames = { web: 'Web', uiux: 'UI/UX', devops: 'DevOps', robotics: 'Robotics', mobile: 'Mobile', design: 'Design' }

// Where every disc sits in the sky. x and y are percent of the sky box,
// d is how close it feels (close discs move more with the mouse), s is its size in pixels.
var WIDE = [
  { x: 58, y: 24, d: 1.0, s: 112 },
  { x: 81, y: 17, d: 0.7, s: 84 },
  { x: 70, y: 52, d: 1.3, s: 152 },
  { x: 92, y: 50, d: 0.8, s: 88 },
  { x: 57, y: 80, d: 0.8, s: 92 },
  { x: 83, y: 80, d: 1.05, s: 120 }
]
var NARROW = [
  { x: 24, y: 20, d: 0.9, s: 92 },
  { x: 72, y: 15, d: 0.7, s: 76 },
  { x: 48, y: 50, d: 1.3, s: 124 },
  { x: 87, y: 52, d: 0.8, s: 76 },
  { x: 18, y: 80, d: 0.8, s: 80 },
  { x: 70, y: 83, d: 1.0, s: 98 }
]
// which discs are joined by a line (like stars in a constellation)
var LINKS = [[0, 1], [1, 3], [3, 5], [5, 4], [4, 2], [2, 0], [2, 1], [2, 5]]

function clamp(n, lo, hi) {
  return Math.max(lo, Math.min(hi, n))
}
// a little overshoot, so the discs pop into place
function easeOutBack(t) {
  var c = 1.70158
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2)
}

// The big picture on the Home page: my projects as discs floating in the night sky.
// Move the mouse and the sky moves, lines join the discs, and the discs near the mouse light up.
//   list - the projects from data.js
//   go   - true when the opening animation should start
function Constellation({ list, go }) {
  var sky = useRef(null)
  var canvas = useRef(null)

  useEffect(function () {
    if (!go) {
      return
    }
    var el = sky.current
    var cv = canvas.current
    var ctx = cv.getContext('2d')
    var discs = el.querySelectorAll('.cn-disc')
    var count = discs.length
    var hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    var t0 = performance.now()
    var frame = 0
    var w = 0
    var h = 0
    var pointer = { x: 0, y: 0, on: false }
    var smooth = { x: 0, y: 0 }
    var pos = []
    var isNear = []
    for (var n = 0; n < count; n++) {
      pos.push({ x: 0, y: 0 })
      isNear.push(false)
    }

    function size() {
      w = el.clientWidth
      h = el.clientHeight
      var dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()

    function onMove(e) {
      var box = el.getBoundingClientRect()
      pointer.x = e.clientX - box.left
      pointer.y = e.clientY - box.top
      pointer.on = pointer.x >= 0 && pointer.x <= w && pointer.y >= 0 && pointer.y <= h
    }
    function onLeave() {
      pointer.on = false
    }
    if (hasMouse) {
      window.addEventListener('mousemove', onMove)
      document.addEventListener('mouseleave', onLeave)
    }
    window.addEventListener('resize', size)

    function draw(now) {
      var t = reduceMotion ? 99999 : now - t0

      // phones have no mouse, so a pretend mouse wanders around by itself
      if (!hasMouse) {
        pointer.x = w * (0.5 + 0.38 * Math.sin(t * 0.0007))
        pointer.y = h * (0.5 + 0.32 * Math.sin(t * 0.0011 + 1))
        pointer.on = true
      }

      // below 1100px wide the sky sits under the text, so it uses the second layout
      var narrow = w < 1100
      var slots = narrow ? NARROW : WIDE
      var k = narrow ? clamp(w / 420, 0.6, 1) : clamp(w / 1300, 0.65, 1.1)
      var tx = pointer.on ? (pointer.x / w - 0.5) * 2 : 0
      var ty = pointer.on ? (pointer.y / h - 0.5) * 2 : 0
      smooth.x = smooth.x + (tx - smooth.x) * 0.06
      smooth.y = smooth.y + (ty - smooth.y) * 0.06

      // ----- the discs -----
      for (var i = 0; i < count; i++) {
        var slot = slots[i % slots.length]
        var appear = clamp((t - 350 - i * 170) / 950, 0, 1)
        var pop = easeOutBack(appear)

        var bx = (slot.x + Math.floor(i / slots.length) * 4) / 100 * w
        var by = slot.y / 100 * h
        var floatX = reduceMotion ? 0 : Math.sin(t * 0.0005 + i * 1.7) * 7
        var floatY = reduceMotion ? 0 : Math.cos(t * 0.0006 + i * 2.3) * 9
        var px = bx + floatX - smooth.x * slot.d * 34
        var py = by + floatY - smooth.y * slot.d * 24

        // a disc leans towards the mouse when it is close
        var dx = pointer.x - px
        var dy = pointer.y - py
        var dist = Math.sqrt(dx * dx + dy * dy)
        var reach = 170 * k
        var near = pointer.on && dist < reach
        if (near) {
          var pull = (1 - dist / reach) * 0.12
          px = px + dx * pull
          py = py + dy * pull
        }

        // at the start every disc flies out from the middle of the sky
        var cx = w * 0.5
        var cy = h * 0.5
        var fx = cx + (px - cx) * pop
        var fy = cy + (py - cy) * pop
        pos[i].x = fx
        pos[i].y = fy

        var scale = (slot.s / 120) * k * pop * (near ? 1.1 : 1)
        var disc = discs[i]
        disc.style.transform = 'translate3d(' + fx.toFixed(1) + 'px,' + fy.toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + Math.max(scale, 0.001).toFixed(3) + ')'
        disc.style.setProperty('--inv', clamp(1 / Math.max(scale, 0.3), 0.7, 2.4).toFixed(3))
        disc.style.opacity = clamp(appear * 2.5, 0, 1) * (slot.d < 0.9 ? 0.88 : 1)

        if (near !== isNear[i]) {
          isNear[i] = near
          if (near) {
            disc.classList.add('near')
          } else {
            disc.classList.remove('near')
          }
        }
      }

      // ----- the lines -----
      ctx.clearRect(0, 0, w, h)
      var lineIn = clamp((t - 1500) / 1000, 0, 1)
      if (lineIn > 0) {
        ctx.lineWidth = 1
        for (var l = 0; l < LINKS.length; l++) {
          var a = LINKS[l][0]
          var b = LINKS[l][1]
          if (a >= count || b >= count) {
            continue
          }
          var ex = pos[a].x + (pos[b].x - pos[a].x) * lineIn
          var ey = pos[a].y + (pos[b].y - pos[a].y) * lineIn
          ctx.strokeStyle = 'rgba(185, 194, 224, 0.26)'
          ctx.beginPath()
          ctx.moveTo(pos[a].x, pos[a].y)
          ctx.lineTo(ex, ey)
          ctx.stroke()

          // a small light travels along each line
          if (lineIn >= 1 && !reduceMotion) {
            var u = ((t * 0.00018 + l * 0.17) % 1)
            var sx = pos[a].x + (pos[b].x - pos[a].x) * u
            var sy = pos[a].y + (pos[b].y - pos[a].y) * u
            ctx.fillStyle = 'rgba(255, 159, 122, 0.9)'
            ctx.beginPath()
            ctx.arc(sx, sy, 2.2, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }

      // lines from the mouse to the discs around it
      if (pointer.on && lineIn >= 1) {
        var linkReach = 280 * k
        for (var m = 0; m < count; m++) {
          var ddx = pos[m].x - pointer.x
          var ddy = pos[m].y - pointer.y
          var dd = Math.sqrt(ddx * ddx + ddy * ddy)
          if (dd < linkReach) {
            var alpha = (1 - dd / linkReach) * 0.75
            ctx.strokeStyle = 'rgba(255, 159, 122, ' + alpha.toFixed(3) + ')'
            ctx.lineWidth = 1.4
            ctx.beginPath()
            ctx.moveTo(pointer.x, pointer.y)
            ctx.lineTo(pos[m].x, pos[m].y)
            ctx.stroke()
          }
        }
        ctx.fillStyle = 'rgba(255, 217, 199, 0.9)'
        ctx.beginPath()
        ctx.arc(pointer.x, pointer.y, 3, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduceMotion) {
        frame = requestAnimationFrame(draw)
      }
    }
    frame = requestAnimationFrame(draw)

    return function () {
      cancelAnimationFrame(frame)
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('resize', size)
    }
  }, [go, list.length])

  var items = []
  for (var i = 0; i < list.length; i++) {
    var p = list[i]
    var faceStyle = p.cover ? { backgroundImage: 'url(' + p.cover + ')' } : null
    items.push(
      <Link key={p.id} to={'/projects/' + p.id} className="cn-disc" aria-label={'Open project: ' + p.title}>
        <span className={'cn-face ' + p.color} style={faceStyle}></span>
        <span className="cn-hole"></span>
        {p.cover ? null : <span className="cn-code">{p.code}</span>}
        <span className="cn-tip"><b>{p.title}</b><small>{typeNames[p.type]}</small></span>
      </Link>
    )
  }

  return (
    <div className="cn-sky" ref={sky}>
      <canvas className="cn-lines" ref={canvas}></canvas>
      {items}
    </div>
  )
}

export default Constellation
