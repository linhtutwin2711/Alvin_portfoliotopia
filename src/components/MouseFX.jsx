import { useEffect, useRef } from 'react'
import { reduceMotion } from '../utils.js'

// Things the "target lock" frame can grab when the mouse is over them
var HOVER = 'a, button, .card, .vault-file, .pills li, .journey li, .facts li, .bubbles li, .stat, [data-hover]'
// Things that already have their own hover effect (or move in 3D), so the frame leaves them alone
var SKIP = '.pdx-disc, .wall-tile, .wh-row, .sp-card, .mini-disc, .vm, .rail-dot'
// colours of the sparkles (red, green, blue)
var COLOURS = ['255,159,122', '255,217,199', '76,111,255', '185,194,224']

// One effect for the whole site, so every page reacts to the mouse:
//   1. a soft glow that follows the mouse like a torch
//   2. a trail of little sparkles
//   3. a "target lock" frame that slides onto whatever you can click
function MouseFX() {
  var glow = useRef(null)
  var lock = useRef(null)
  var canvas = useRef(null)

  useEffect(function () {
    // skip phones/tablets (no mouse) and people who want less movement
    var hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!hasMouse || reduceMotion) {
      return
    }

    var glowEl = glow.current
    var lockEl = lock.current
    var cv = canvas.current
    var ctx = cv.getContext('2d')
    var sparks = []
    var mouse = { x: -200, y: -200 }
    var torch = { x: -200, y: -200 }
    var lastSpark = { x: -200, y: -200 }
    var box = { x: 0, y: 0, w: 0, h: 0 }
    var target = null
    var lastMove = 0
    var frame = 0
    var running = false

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(window.innerWidth * dpr)
      cv.height = Math.round(window.innerHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    function addSpark(x, y) {
      if (sparks.length > 70) {
        return
      }
      sparks.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.7,
        vy: Math.random() * 0.5 + 0.1,
        age: 0,
        life: 600 + Math.random() * 500,
        size: 1.5 + Math.random() * 2.5,
        colour: COLOURS[Math.floor(Math.random() * COLOURS.length)],
        star: Math.random() < 0.35
      })
    }

    function lockOn(el) {
      target = el
      if (!el) {
        lockEl.classList.remove('on')
        return
      }
      var cs = window.getComputedStyle(el)
      lockEl.style.borderRadius = cs.borderRadius === '0px' ? '12px' : cs.borderRadius
      // the first time, the frame starts small at the mouse and grows onto the target
      if (!lockEl.classList.contains('on')) {
        box.x = mouse.x
        box.y = mouse.y
        box.w = 0
        box.h = 0
      }
      lockEl.classList.add('on')
    }

    function onMove(e) {
      mouse.x = e.clientX
      mouse.y = e.clientY
      lastMove = performance.now()
      glowEl.classList.add('on')

      // sparkles every time the mouse has moved a bit
      var dx = mouse.x - lastSpark.x
      var dy = mouse.y - lastSpark.y
      if (dx * dx + dy * dy > 16 * 16) {
        addSpark(mouse.x, mouse.y)
        if (Math.random() < 0.5) {
          addSpark(mouse.x, mouse.y)
        }
        lastSpark.x = mouse.x
        lastSpark.y = mouse.y
      }

      // find what the mouse is over
      var found = null
      if (e.target && e.target.closest) {
        found = e.target.closest(HOVER)
        if (found && found.closest(SKIP)) {
          found = null
        }
        if (found) {
          var r = found.getBoundingClientRect()
          // ignore huge things (like a link that wraps a whole section) and tiny ones
          if (r.width > window.innerWidth * 0.8 || r.height > window.innerHeight * 0.75 || r.width < 8 || r.height < 8) {
            found = null
          }
        }
      }
      if (found !== target) {
        lockOn(found)
      }

      if (!running) {
        running = true
        frame = requestAnimationFrame(tick)
      }
    }

    function onLeave() {
      glowEl.classList.remove('on')
      lockOn(null)
    }

    function tick(now) {
      // the glow follows the mouse a little behind it
      torch.x = torch.x + (mouse.x - torch.x) * 0.16
      torch.y = torch.y + (mouse.y - torch.y) * 0.16
      glowEl.style.transform = 'translate(' + torch.x.toFixed(1) + 'px,' + torch.y.toFixed(1) + 'px)'

      // the frame slides onto its target (and keeps following it if the target moves)
      if (target) {
        if (!target.isConnected) {
          lockOn(null)
        } else {
          var r = target.getBoundingClientRect()
          var pad = 6
          box.x = box.x + (r.left - pad - box.x) * 0.3
          box.y = box.y + (r.top - pad - box.y) * 0.3
          box.w = box.w + (r.width + pad * 2 - box.w) * 0.3
          box.h = box.h + (r.height + pad * 2 - box.h) * 0.3
          lockEl.style.transform = 'translate(' + box.x.toFixed(1) + 'px,' + box.y.toFixed(1) + 'px)'
          lockEl.style.width = box.w.toFixed(1) + 'px'
          lockEl.style.height = box.h.toFixed(1) + 'px'
          lockEl.style.setProperty('--fx', (mouse.x - box.x).toFixed(0) + 'px')
          lockEl.style.setProperty('--fy', (mouse.y - box.y).toFixed(0) + 'px')
        }
      }

      // sparkles
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      var alive = []
      for (var i = 0; i < sparks.length; i++) {
        var s = sparks[i]
        s.age = s.age + 16
        if (s.age >= s.life) {
          continue
        }
        s.x = s.x + s.vx
        s.y = s.y + s.vy
        s.vy = s.vy + 0.012
        var a = 1 - s.age / s.life
        ctx.fillStyle = 'rgba(' + s.colour + ',' + (a * 0.9).toFixed(2) + ')'
        if (s.star) {
          // a little four-point star
          var r1 = s.size * 2.2 * a + 1
          var r2 = r1 * 0.28
          ctx.beginPath()
          ctx.moveTo(s.x, s.y - r1)
          ctx.lineTo(s.x + r2, s.y - r2)
          ctx.lineTo(s.x + r1, s.y)
          ctx.lineTo(s.x + r2, s.y + r2)
          ctx.lineTo(s.x, s.y + r1)
          ctx.lineTo(s.x - r2, s.y + r2)
          ctx.lineTo(s.x - r1, s.y)
          ctx.lineTo(s.x - r2, s.y - r2)
          ctx.closePath()
          ctx.fill()
        } else {
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.size * a + 0.4, 0, Math.PI * 2)
          ctx.fill()
        }
        alive.push(s)
      }
      sparks = alive

      // stop the loop when nothing is moving, so the page stays light
      var idle = now - lastMove > 1500
      if (idle && sparks.length === 0 && !target) {
        running = false
        return
      }
      frame = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('resize', resize)
    document.addEventListener('mouseleave', onLeave)

    return function () {
      cancelAnimationFrame(frame)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('resize', resize)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <>
      <div className="fx-glow" ref={glow} aria-hidden="true"></div>
      <canvas className="fx-trail" ref={canvas} aria-hidden="true"></canvas>
      <div className="fx-lock" ref={lock} aria-hidden="true"></div>
    </>
  )
}

export default MouseFX
