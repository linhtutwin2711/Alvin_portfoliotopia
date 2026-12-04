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
  return 'https://www.youtube.com/embed/' + id + '?autoplay=1&rel=0&enablejsapi=1'
}

// The pop-up that opens when you click the disc.
// "from" is where the click happened, so the video opens out of the disc.
function VideoModal({ project, from, onClose }) {
  var [closing, setClosing] = useState(false)
  var closeBtn = useRef(null)
  var closeRef = useRef(null)
  var videoRef = useRef(null)
  var frameRef = useRef(null)
  var [speed, setSpeed] = useState(1)
  var isClosing = useRef(false)
  var url = project.video || ''
  var embed = youtubeEmbed(url)

  function close() {
    if (isClosing.current) { return }
    isClosing.current = true
    setClosing(true)
    setTimeout(onClose, 300)
  }

  // jump forward or back by some seconds (only works for video files)
  function skip(seconds) {
    var v = videoRef.current
    if (!v) { return }
    var t = v.currentTime + seconds
    if (t < 0) { t = 0 }
    if (v.duration && t > v.duration) { t = v.duration }
    v.currentTime = t
  }

  // go through the speeds 1x, 1.5x, 2x and back to 1x
  function nextSpeed() {
    var speeds = [1, 1.5, 2]
    var next = speeds[0]
    for (var i = 0; i < speeds.length; i++) {
      if (speeds[i] === speed) { next = speeds[(i + 1) % speeds.length] }
    }
    setSpeed(next)
    if (videoRef.current) { videoRef.current.playbackRate = next }
    if (frameRef.current && frameRef.current.contentWindow) {
      frameRef.current.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'setPlaybackRate', args: [next] }), '*')
    }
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
      <iframe className="vm-media" ref={frameRef} src={embed} title={project.title + ' demo video'}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen></iframe>
    )
  } else if (url) {
    player = (
      <video className="vm-media" ref={videoRef} src={url} poster={project.cover} controls autoPlay playsInline preload="metadata"></video>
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
        {url ? (
          <div className="vm-ctrls">
            {!embed ? <button className="vm-ctrl" onClick={function () { skip(-10) }} aria-label="Go back 10 seconds">« 10s</button> : null}
            {!embed ? <button className="vm-ctrl" onClick={function () { skip(10) }} aria-label="Skip forward 10 seconds">10s »</button> : null}
            <button className="vm-ctrl vm-speed" onClick={nextSpeed} aria-label="Change playback speed">Speed {speed}x</button>
          </div>
        ) : null}
        <p className="vm-hint">Press Esc or click outside to close</p>
      </div>
    </div>,
    document.body
  )
}

export default VideoModal
