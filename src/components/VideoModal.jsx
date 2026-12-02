import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// Turns a YouTube link into an embed link. Returns '' if it is not a YouTube link.
function youtubeEmbed(url) {
  var id = ''
  var m = url.match(/youtu\.be\/([\w-]{6,})/)
  if (m) { id = m[1] }
  if (!id) {
    m = url.match(/youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)([\w-]{6,})/)
    if (m) { id = m[1] }
  }
  if (!id) { return '' }
  return 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0'
}

// The pop-up that opens when you click the disc.
// "from" is where the click happened, so the video opens out of the disc.
function VideoModal({ project, from, onClose }) {
  var [closing, setClosing] = useState(false)
  var closeBtn = useRef(null)
  var closeRef = useRef(null)
  var isClosing = useRef(false)
  var url = project.video || ''
  var embed = youtubeEmbed(url)

  function close() {
    if (isClosing.current) { return }
    isClosing.current = true
    setClosing(true)
    setTimeout(onClose, 300)
  }

  // the key listener below is set up only once, so it reads the latest close() from here
  useEffect(function () {
    closeRef.current = close
  })

  // Esc closes, the page behind does not scroll, and focus goes back to the disc after
  useEffect(function () {
    var before = document.activeElement
    var oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (closeBtn.current) { closeBtn.current.focus() }

    function onKey(e) {
      if (e.key === 'Escape' && closeRef.current) { closeRef.current() }
    }
    window.addEventListener('keydown', onKey)
    return function () {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = oldOverflow
      if (before && before.focus) { before.focus() }
    }
  }, [])

  var player
  if (embed) {
    player = (
      <iframe className="vm-media" src={embed} title={project.title + ' demo video'}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen></iframe>
    )
  } else if (url) {
    player = (
      <video className="vm-media" src={url} poster={project.cover} controls autoPlay playsInline preload="metadata"></video>
    )
  } else {
    // no video yet: a little "loading" screen
    player = (
      <div className="vm-soon" style={project.cover ? { backgroundImage: 'url(' + project.cover + ')' } : null}>
        <div className="vm-soon-box">
          <span className="vm-soon-title">DEMO LOADING...</span>
          <span className="vm-bar"><i></i></span>
          <span className="vm-soon-text">The demo video for {project.title} is coming soon.</span>
        </div>
      </div>
    )
  }

  var style = { '--ox': from.x + 'px', '--oy': from.y + 'px' }

  return createPortal(
    <div className={closing ? 'vm closing' : 'vm'} style={style} onClick={close} role="dialog" aria-modal="true" aria-label={project.title + ' demo video'}>
      <div className="vm-panel" onClick={function (e) { e.stopPropagation() }}>
        <div className="vm-bar-top">
          <span className="vm-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span className="vm-name">{project.code} · demo</span>
          <button className="vm-close" ref={closeBtn} onClick={close} aria-label="Close video" data-cursor="CLOSE">✕</button>
        </div>
        <div className="vm-screen">{player}</div>
        <p className="vm-hint">Press Esc or click outside to close</p>
      </div>
    </div>,
    document.body
  )
}

export default VideoModal
