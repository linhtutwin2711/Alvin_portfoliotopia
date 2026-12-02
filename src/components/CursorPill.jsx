import { useEffect, useRef } from 'react'
import { reduceMotion } from '../utils.js'

// A small dot that follows the mouse. Over anything with data-cursor="VIEW"
// it grows into a bigger circle with that word inside.
function CursorPill() {
  var pill = useRef(null)

  useEffect(function () {
    // skip phones/tablets (no mouse) and people who want less movement
    var hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!hasMouse || reduceMotion) {
      return
    }

    var el = pill.current
    var mouseX = 0
    var mouseY = 0
    var x = 0
    var y = 0
    var frame = 0

    function onMove(e) {
      mouseX = e.clientX
      mouseY = e.clientY
      el.classList.add('on')

      var target = e.target.closest('[data-cursor]')
      if (target) {
        el.textContent = target.getAttribute('data-cursor')
        el.classList.add('big')
      } else {
        el.classList.remove('big')
      }
    }

    function onLeave() {
      el.classList.remove('on')
    }

    // every frame, move the dot a little closer to the mouse (this makes it feel smooth)
    function loop() {
      x = x + (mouseX - x) * 0.15
      y = y + (mouseY - y) * 0.15
      el.style.transform = 'translate(' + x + 'px, ' + y + 'px) translate(-50%, -50%)'
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)

    window.addEventListener('mousemove', onMove)
    document.addEventListener('mouseleave', onLeave)

    return function () {
      cancelAnimationFrame(frame)
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return <div className="cursor-pill" ref={pill} aria-hidden="true"></div>
}

export default CursorPill
