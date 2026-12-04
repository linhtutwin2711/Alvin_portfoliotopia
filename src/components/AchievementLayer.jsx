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

  var stateText = item.statusText || 'Earned'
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

  // the Social Activity page: how the module works, the hours done, and each activity
  var socialPart = null
  if (item.social) {
    var sc = item.social
    var ruleList = []
    for (var r = 0; r < sc.rules.length; r++) {
      var rule = sc.rules[r]
      ruleList.push(
        <li key={r}>
          {rule.text}
          {rule.link ? <span className="ac-source"> <a href={rule.link} target="_blank" rel="noreferrer">{rule.linkText}</a></span> : null}
        </li>
      )
    }
    var totalHours = 0
    var actList = []
    for (var a = 0; a < sc.activities.length; a++) {
      var act = sc.activities[a]
      totalHours = totalHours + act.hours
      var media = <p className="ac-vid-soon">Video coming soon</p>
      if (act.video) {
        if (/\.(mp4|webm)$/i.test(act.video)) {
          media = <video className="ac-vid" src={act.video} controls preload="metadata"></video>
        } else {
          media = <a className="ac-vid-link" href={act.video} target="_blank" rel="noreferrer">Watch the video</a>
        }
      }
      actList.push(
        <article className="ac-act" key={a}>
          <div className="ac-act-top"><span>{act.tag}</span><span>{act.date} · {act.hours} h</span></div>
          <h4>{act.title}</h4>
          <p>{act.text}</p>
          {media}
        </article>
      )
    }
    var barPercent = Math.min(100, (totalHours / sc.requiredHours) * 100)
    socialPart = (
      <section className="ac-social">
        <h3>How the module works</h3>
        <ul className="ac-rules">{ruleList}</ul>

        <h3>My hours</h3>
        <div className="ac-hours">
          <div className="ac-hours-top"><b>{totalHours} / {sc.requiredHours} hours</b><span>{sc.activities.length} activities</span></div>
          <div className="ac-bar"><i style={{ width: barPercent + '%' }}></i></div>
        </div>

        <h3>The {sc.activities.length} activities</h3>
        <div className="ac-acts">{actList}</div>
      </section>
    )
  }

  // extra fact rows (like Prize, Event) if this achievement has any
  var factRows = []
  var factList = item.facts || []
  for (var q = 0; q < factList.length; q++) {
    factRows.push(<div key={'f' + q}><dt>{factList[q].label}</dt><dd>{factList[q].value}</dd></div>)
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
          {factRows}
        </dl>
      </section>

      {socialPart}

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
