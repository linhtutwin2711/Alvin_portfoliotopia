import { useEffect, useRef } from 'react'

// How much extra scrolling (in pixels) it takes to jump to the next page
var NEED = 700

// After the line is full, wait this long (in milliseconds) before going to the next page
var PAUSE = 900

// Lets the person keep scrolling past the bottom of a page to go to the next one.
//   box        - a ref to the scrolling box, or null when the whole page scrolls
//   enabled    - false = do nothing (for example while another page covers this one)
//   onProgress - called with a number from 0 to 1 while the person is pulling
//   onDone     - called once when they have scrolled far enough (after a short pause)
function useOverscroll(box, enabled, onProgress, onDone) {
  // keep the latest functions here, so the listeners below never use old ones
  var progressFn = useRef(onProgress)
  var doneFn = useRef(onDone)
  useEffect(function () {
    progressFn.current = onProgress
    doneFn.current = onDone
  })

  useEffect(function () {
    if (!enabled) { return }
    var el = box ? box.current : null
    var target = el || window
    var pull = 0
    var armed = true      // false while a scroll that started higher up is still coasting
    var finished = false
    var timer = null
    var doneTimer = null
    var touchY = null
    var touchWasAtBottom = false

    function atBottom() {
      if (el) {
        return el.scrollTop + el.clientHeight >= el.scrollHeight - 4
      }
      return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4
    }

    function show(amount) {
      pull = amount
      if (pull < 0) { pull = 0 }
      progressFn.current(Math.min(pull / NEED, 1))
      if (pull >= NEED && !finished) {
        finished = true
        clearTimeout(timer)
        doneTimer = setTimeout(function () {
          doneFn.current()
        }, PAUSE)
      }
    }

    // after a short pause, the pull relaxes back and a new scroll can start
    function relaxSoon() {
      clearTimeout(timer)
      timer = setTimeout(function () {
        if (finished) { return }
        armed = true
        show(0)
      }, 300)
    }

    function onWheel(e) {
      if (finished) { return }
      if (e.deltaY > 0 && atBottom()) {
        // pull at half speed so it takes a real push
        if (armed) { show(pull + e.deltaY * 0.5) }
      } else {
        // scrolling up, or still on the way down: this scroll does not count
        if (!atBottom()) { armed = false }
        show(0)
      }
      relaxSoon()
    }

    function onTouchStart(e) {
      touchY = e.touches[0].clientY
      touchWasAtBottom = atBottom()
    }

    function onTouchMove(e) {
      if (finished || touchY === null || !touchWasAtBottom) { return }
      var dy = touchY - e.touches[0].clientY
      show(dy)
    }

    function onTouchEnd() {
      touchY = null
      if (!finished) { show(0) }
    }

    target.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd)
    return function () {
      clearTimeout(timer)
      clearTimeout(doneTimer)
      target.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
      progressFn.current(0)
    }
  }, [box, enabled])
}

export default useOverscroll
