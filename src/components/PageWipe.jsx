import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

// Two coloured panels that slide up and reveal the new page
function PageWipe() {
  var location = useLocation()
  var firstTime = useRef(true)
  var [count, setCount] = useState(0)

  useEffect(function () {
    // do not play on the very first load (the loading screen is already there)
    if (firstTime.current) {
      firstTime.current = false
      return
    }
    setCount(function (n) {
      return n + 1
    })
  }, [location.pathname])

  if (count === 0) {
    return null
  }

  // a new "key" makes the animation start again on every page change
  return (
    <div className="wipe" key={count} aria-hidden="true">
      <div className="wipe-panel one"></div>
      <div className="wipe-panel two"></div>
    </div>
  )
}

export default PageWipe
