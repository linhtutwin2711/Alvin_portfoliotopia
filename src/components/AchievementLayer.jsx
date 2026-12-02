import { useEffect, useRef, useState } from 'react'
import useOverscroll from '../useOverscroll.js'

// The full-screen page for one achievement. A circle of colour grows from
// the card you clicked, then you can scroll, go to the next one, or go back.
//   item / nextItem - this achievement and the one after it
//   x, y            - where the colour circle grows from
//   isTop           - only the top page listens to the keyboard
function AchievementLayer({ item, nextItem, x, y, closing, isTop, onClose, onNext }) {
  var [scrolled, setScrolled] = useState(false)
  var root = useRef(null)

  // keep scrolling past the bottom and the next achievement opens by itself
  useOverscroll(root, isTop && !closing, function (amount) {
    if (root.current) {
      root.current.style.setProperty('--pull', amount)
      if (amount >= 1) { root.current.classList.add('ready') } else { root.current.classList.remove('ready') }
    }
  }, function () {
    var box = root.current.querySelector('.ac-nextcard').getBoundingClientRect()
    onNext(box.left + box.width / 2, box.top + box.height / 2)
  })

  // Escape = back, right arrow = next
  useEffect(function () {
    if (!isTop) { return }
    function onKey(e) {
      if (e.key === 'Escape') { onClose() }
      if (e.key === 'ArrowRight') { onNext(window.innerWidth / 2, window.innerHeight - 40) }
    }
    window.addEventListener('keydown', onKey)
    return function () {
      window.removeEventListener('keydown', onKey)
    }
  }, [isTop, onClose, onNext])

  function onScroll(e) {
    setScrolled(e.currentTarget.scrollTop > 40)
  }

  // the next colour grows from the button you pressed
  function clickNext(e) {
    var box = e.currentTarget.getBoundingClientRect()
    onNext(box.left + box.width / 2, box.top + box.height / 2)
  }

  var stateText = 'Earned'
  if (item.state === 'now') { stateText = 'In progress' }
  if (item.state === 'locked') { stateText = 'Not unlocked yet' }

  var layerClass = 'ac-layer ' + item.color
  if (item.state === 'locked') { layerClass += ' locked' }
  if (closing) { layerClass += ' closing' }

  // the photos (if this achievement has any)
  var hasPhotos = item.photos.length > 0
  var gallery = []
  for (var g = 0; g < item.photos.length; g++) {
    var ph = item.photos[g]
    gallery.push(
      <figure key={g}>
        <img src={ph.src} alt={ph.alt} loading="lazy" />
        <figcaption>{ph.caption}</figcaption>
      </figure>
    )
  }

  var stickerClass = 'ac-sticker'
  if (scrolled) { stickerClass += ' hide' }

  return (
    <div className={layerClass} ref={root} style={{ '--cx': x + 'px', '--cy': y + 'px' }} onScroll={onScroll}>
      <button className="ac-back" onClick={onClose}>back to achievements</button>

      <section className="ac-hero">
        <div className={hasPhotos ? 'ac-card photo' : 'ac-card'}>
          {hasPhotos ? (
            <img className="ac-hero-img" src={item.photos[0].src} alt={item.photos[0].alt} />
          ) : (
            <span className="ac-art">
              <span className="sp-dot one"></span>
              <span className="sp-dot two"></span>
              <span className="sp-star"></span>
            </span>
          )}
          {hasPhotos ? null : <span className="ac-bigtext">{item.big}</span>}
          <span className={stickerClass}>keep scrolling !</span>
        </div>
        <h2 className="ac-name">{item.title}</h2>
      </section>

      <section className="ac-body">
        <p className="ac-kick">{item.kicker}</p>
        <p className="ac-text">{item.text}</p>
        <dl className="ac-facts">
          <div><dt>Status</dt><dd>{stateText}</dd></div>
          <div><dt>Type</dt><dd>{item.type}</dd></div>
        </dl>
      </section>

      {hasPhotos ? (
        <section className="ac-gallery" aria-label="Photos">
          {gallery}
        </section>
      ) : null}

      <section className="ac-nextblock">
        <button className={'ac-nextcard ' + nextItem.color} onClick={clickNext}>
          <span>Next up</span>
          <b>{nextItem.title}</b>
          <em><i>keep scrolling or click</i><u>loading next...</u></em>
        </button>
      </section>

      <button className="ac-nextpill" onClick={clickNext}>next up... {nextItem.title}</button>
    </div>
  )
}

export default AchievementLayer
