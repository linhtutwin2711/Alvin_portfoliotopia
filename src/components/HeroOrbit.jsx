import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { reduceMotion } from '../utils.js'

// My photo in the middle, and my projects (the discs) circling around it.
// Discs at the front are bigger, discs at the back are smaller and go behind the photo.
function HeroOrbit({ list, go }) {
  var box = useRef(null)
  var angle = useRef(0)
  var slow = useRef(false)

  useEffect(function () {
    var frameId = 0
    var speed = 0.0045
    var current = speed
    var begin = 0
    var tilt = -0.22 // the whole ring leans a little

    function place() {
      // (the page can be leaving just as this runs)
      if (!box.current) {
        return
      }
      var width = box.current.clientWidth
      var rx = Math.min(150, width * 0.43)
      var ry = rx * 0.34

      // when "go" turns on, the discs fly out from the photo (about 1 second)
      var out = 0
      if (go) {
        out = (performance.now() - begin) / 1100
        if (out < 0) {
          out = 0
        }
        if (out > 1) {
          out = 1
        }
        out = 1 - Math.pow(1 - out, 3)
      }
      if (reduceMotion && go) {
        out = 1
      }

      var els = box.current.querySelectorAll('.mini-disc')
      for (var i = 0; i < els.length; i++) {
        var el = els[i]
        var a = angle.current + i * (Math.PI * 2 / list.length)
        var x = Math.cos(a) * rx * out
        var y = Math.sin(a) * ry * out
        var tx = x * Math.cos(tilt) - y * Math.sin(tilt)
        var ty = x * Math.sin(tilt) + y * Math.cos(tilt)
        var front = (Math.sin(a) + 1) / 2 // 0 = at the back, 1 = at the front
        var scale = 0.6 + front * 0.55
        el.style.transform = 'translate(' + tx.toFixed(1) + 'px, ' + ty.toFixed(1) + 'px) scale(' + scale.toFixed(3) + ')'
        el.style.opacity = ((0.45 + front * 0.55) * out).toFixed(3)
        if (front > 0.5) {
          el.style.zIndex = 3
        } else {
          el.style.zIndex = 1
        }
      }
    }

    function loop() {
      var want = speed
      if (slow.current) {
        want = 0.0008
      }
      current = current + (want - current) * 0.06
      angle.current = angle.current + current
      place()
      frameId = requestAnimationFrame(loop)
    }

    begin = performance.now() + 350
    if (reduceMotion) {
      place()
    } else {
      loop()
    }

    function onResize() {
      place()
    }
    window.addEventListener('resize', onResize)

    return function () {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', onResize)
    }
  }, [list, go])

  var items = []
  for (var i = 0; i < list.length; i++) {
    var p = list[i]
    var style = null
    if (p.cover) {
      style = { backgroundImage: 'url(' + p.cover + ')' }
    }
    items.push(
      <Link key={p.id} to={'/projects/' + p.id} className={'mini-disc ' + p.color} style={style}
        data-cursor={p.title} aria-label={'Open project: ' + p.title}></Link>
    )
  }

  return (
    <div className="ach-orbit" ref={box}
      onMouseEnter={function () { slow.current = true }}
      onMouseLeave={function () { slow.current = false }}>
      <div className="ach-avatar">
        <img src="/images/photo-circle.jpg" alt="Photo of Lin Htut Win Alvin" />
      </div>
      {items}
    </div>
  )
}

export default HeroOrbit
