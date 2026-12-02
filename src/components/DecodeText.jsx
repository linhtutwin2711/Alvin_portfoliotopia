import { useEffect, useState } from 'react'
import { reduceMotion } from '../utils.js'

var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>'

// Shows random letters first, then locks each one into the real letter from left to right
// (like a hacking game). "go" starts it, "start" waits that many milliseconds first.
function DecodeText({ text, go, start }) {
  var [live, setLive] = useState([])
  var [done, setDone] = useState(reduceMotion)

  useEffect(function () {
    if (!go || reduceMotion) {
      return
    }
    var begin = performance.now() + (start || 0)
    var frameId = 0
    var count = 0

    function tick(now) {
      var t = now - begin
      count = count + 1
      // change the random letters only every 3rd frame so they do not flicker too much
      if (count % 3 === 1 || t > 300 + text.length * 70) {
        var out = []
        var allLocked = true
        for (var i = 0; i < text.length; i++) {
          var ch = text.charAt(i)
          if (ch === ' ') {
            out.push({ c: ' ', locked: true })
          } else if (t >= 300 + i * 70) {
            out.push({ c: ch, locked: true })
          } else {
            allLocked = false
            if (t < 0) {
              out.push({ c: '', locked: false })
            } else {
              out.push({ c: letters.charAt(Math.floor(Math.random() * letters.length)), locked: false })
            }
          }
        }
        setLive(out)
        if (allLocked) {
          setDone(true)
          return
        }
      }
      frameId = requestAnimationFrame(tick)
    }
    frameId = requestAnimationFrame(tick)

    return function () {
      cancelAnimationFrame(frameId)
    }
  }, [go, text, start])

  var spans = []
  for (var k = 0; k < live.length; k++) {
    spans.push(<i key={k} className={live[k].locked ? 'on' : ''}>{live[k].c}</i>)
  }

  // the real text is always there (hidden while decoding) so the page does not jump around
  return (
    <span className={done ? 'dec done' : 'dec'}>
      <span className="dec-real">{text}</span>
      <span className="dec-live" aria-hidden="true">{spans}</span>
    </span>
  )
}

export default DecodeText
