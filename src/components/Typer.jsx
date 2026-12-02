import { useEffect, useState } from 'react'
import { reduceMotion } from '../utils.js'

// Types a line, waits, deletes it, then types the next one (with a blinking cursor)
function Typer({ lines, go, wait }) {
  var [text, setText] = useState(reduceMotion ? lines[0] : '')

  useEffect(function () {
    if (!go || reduceMotion) {
      return
    }
    var which = 0
    var n = 0
    var typing = true
    var timer = 0

    function step() {
      var line = lines[which]
      if (typing) {
        n = n + 1
        setText(line.slice(0, n))
        if (n >= line.length) {
          typing = false
          timer = setTimeout(step, 1700)
        } else {
          timer = setTimeout(step, 45)
        }
      } else {
        n = n - 1
        setText(line.slice(0, n))
        if (n <= 0) {
          typing = true
          which = (which + 1) % lines.length
          timer = setTimeout(step, 350)
        } else {
          timer = setTimeout(step, 22)
        }
      }
    }
    timer = setTimeout(step, wait || 0)

    return function () {
      clearTimeout(timer)
    }
  }, [go, lines, wait])

  return (
    <p className="typer" aria-label={lines.join(', ')}>
      <span className="typer-arrow" aria-hidden="true">&gt;</span>
      <span aria-hidden="true">{text}</span>
      <i className="typer-caret" aria-hidden="true"></i>
    </p>
  )
}

export default Typer
