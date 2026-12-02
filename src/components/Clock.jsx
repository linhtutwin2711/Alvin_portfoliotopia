import { useEffect, useState } from 'react'

// Gets the time in Singapore, like 21:51:21
function getTime() {
  return new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Singapore', hour12: false })
}

// A live clock that ticks every second
function Clock() {
  var [time, setTime] = useState(getTime())

  useEffect(function () {
    var timer = setInterval(function () {
      setTime(getTime())
    }, 1000)
    // stop the timer when the clock leaves the screen
    return function () {
      clearInterval(timer)
    }
  }, [])

  return (
    <div className="clock" aria-label="Current time in Singapore">
      <span className="clock-time">{time}</span>
      <span className="clock-pill">SGT</span>
    </div>
  )
}

export default Clock
