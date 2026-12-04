import { useEffect, useRef, useState } from 'react'
import { myLinks } from '../data.js'

// the pictures that fade through the "Collaboration" card when you hover it
var workPics = [
  '/images/aidpulse-cover.jpg',
  '/images/robotx-cover.jpg',
  '/images/pizza-cover.jpg',
  '/images/lnf-cover.jpg',
  '/images/f1-cover.jpg',
  '/images/rp-cover.jpg'
]

var arrow = (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

// The "Say hello" pop-up: a dark full-screen sheet with three cards.
// Open it from anywhere with  window.dispatchEvent(new Event('openhello'))
function HelloPopup() {
  var [open, setOpen] = useState(false)
  var [pic, setPic] = useState(0)
  var [hovered, setHovered] = useState('')
  var closeBtn = useRef(null)
  var opener = useRef(null)

  // the Say hello button opens it
  useEffect(function () {
    function onOpen() {
      opener.current = document.activeElement
      setOpen(true)
    }
    window.addEventListener('openhello', onOpen)
    return function () {
      window.removeEventListener('openhello', onOpen)
    }
  }, [])

  // while it is open: Esc closes, the page behind does not scroll, focus goes to the close button
  useEffect(function () {
    if (!open) {
      return
    }
    function onKey(e) {
      if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    var oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    var t = setTimeout(function () {
      if (closeBtn.current) {
        closeBtn.current.focus()
      }
    }, 450)
    return function () {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = oldOverflow
      if (opener.current && opener.current.focus) {
        opener.current.focus()
      }
    }
  }, [open])

  // the Collaboration card flips through my work while the mouse is on it
  useEffect(function () {
    if (hovered !== 'collab') {
      return
    }
    var timer = setInterval(function () {
      setPic(function (n) {
        return (n + 1) % workPics.length
      })
    }, 850)
    return function () {
      clearInterval(timer)
    }
  }, [hovered])

  function enter(e) {
    setHovered(e.currentTarget.getAttribute('data-card'))
  }
  function leave() {
    setHovered('')
  }

  var pics = []
  for (var i = 0; i < workPics.length; i++) {
    pics.push(<img key={i} src={workPics[i]} alt="" className={i === pic ? 'on' : ''} loading="lazy" />)
  }

  var mail = 'mailto:' + myLinks.email

  return (
    <div className={open ? 'hp open' : 'hp'} role="dialog" aria-modal="true" aria-label="Say hello" aria-hidden={open ? undefined : 'true'}>
      <button type="button" className="hp-close" ref={closeBtn} onClick={function () { setOpen(false) }} aria-label="Close" tabIndex={open ? 0 : -1}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>

      <div className="hp-inner">
        <span className="hp-label hp-in" style={{ '--d': '.12s' }}><i></i>LET'S TALK</span>
        <h2 className="hp-title hp-in" style={{ '--d': '.18s' }}>Welcome! It's great to meet you.</h2>

        <div className="hp-cards">
          <a className="hp-card hp-in" style={{ '--d': '.3s' }} data-card="collab" href={mail + '?subject=Collaboration'}
            onMouseEnter={enter} onMouseLeave={leave} onFocus={enter} onBlur={leave} tabIndex={open ? 0 : -1}>
            <span className="hp-media hp-slides">{pics}</span>
            <span className="hp-top"><span className="hp-tag"><i></i>COLLABORATION</span><span className="hp-text">I'm interested in working together.</span></span>
            <span className="hp-go">{arrow}</span>
          </a>

          <a className="hp-card hp-in" style={{ '--d': '.4s' }} data-card="hire" href={mail + '?subject=Internship'}
            onMouseEnter={enter} onMouseLeave={leave} onFocus={enter} onBlur={leave} tabIndex={open ? 0 : -1}>
            <span className="hp-media hp-photo"><img src="/images/photo-about.jpg" alt="" loading="lazy" /></span>
            <span className="hp-top"><span className="hp-tag"><i></i>HIRING</span><span className="hp-text">I'd like to offer an internship.</span></span>
            <span className="hp-go">{arrow}</span>
          </a>

          <div className="hp-card hp-plain hp-in" style={{ '--d': '.5s' }}>
            <span className="hp-top"><span className="hp-tag"><i></i>ANYTHING ELSE</span><span className="hp-text">Just saying hi.</span></span>
            <span className="hp-btns">
              <a className="hp-btn email" href={mail} tabIndex={open ? 0 : -1}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
                <span><small>EMAIL</small>{myLinks.email}</span>
              </a>
              <a className="hp-btn linkedin" href={myLinks.linkedin} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3V9.75zM9.5 9.75h3.8v1.6h.05c.53-.95 1.84-1.95 3.78-1.95 4.04 0 4.77 2.55 4.77 5.87V21h-4v-5.1c0-1.22-.02-2.78-1.77-2.78-1.77 0-2.04 1.32-2.04 2.69V21h-4V9.75z" /></svg>
                <span><small>LINKEDIN</small>Lin Htut Win Alvin</span>
              </a>
            </span>
          </div>
        </div>
      </div>

      <span className="hp-foot hp-in" style={{ '--d': '.6s' }}>Based in Singapore</span>
    </div>
  )
}

export default HelloPopup
