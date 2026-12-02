import { useEffect, useState } from 'react'
import { reduceMotion } from '../utils.js'

// A number that counts up from 0 (slows down at the end)
function CountUp({ to, go, start }) {
  var [n, setN] = useState(reduceMotion ? to : 0)

  useEffect(function () {
    if (!go || reduceMotion) {
      return
    }
    var begin = performance.now() + (start || 0)
    var frameId = 0

    function tick(now) {
      var t = (now - begin) / 1200
      if (t < 0) {
        t = 0
      }
      if (t > 1) {
        t = 1
      }
      var eased = 1 - Math.pow(1 - t, 3)
      setN(Math.round(to * eased))
      if (t < 1) {
        frameId = requestAnimationFrame(tick)
      }
    }
    frameId = requestAnimationFrame(tick)

    return function () {
      cancelAnimationFrame(frameId)
    }
  }, [go, to, start])

  return <b>{n}</b>
}

export default CountUp
