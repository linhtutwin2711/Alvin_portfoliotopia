import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { projects, openLink } from '../data.js'
import { usePageTitle } from '../hooks.js'
import VideoModal from '../components/VideoModal.jsx'

var typeNames = { web: 'Web', uiux: 'UI/UX', devops: 'DevOps', robotics: 'Robotics', mobile: 'Mobile', design: 'Design' }

// 1 -> "01"
function pad(n) {
  if (n < 10) {
    return '0' + n
  }
  return '' + n
}

// The page for one project
function ProjectBody({ id, showMessage }) {
  var p = projects[id - 1]
  var hero = useRef(null)
  var bar = useRef(null)
  // the video pop-up: closed, or open with the spot you clicked
  var [player, setPlayer] = useState(null)
  usePageTitle(p.title + ' - Lin Htut Win Alvin')

  // previous and next project
  var prev = projects[(p.id - 2 + projects.length) % projects.length]
  var next = projects[p.id % projects.length]
  // a design project has no demo video, so hide the video parts for it
  var showVideo = p.video || p.type !== 'design'

  // the thin line at the top that fills as you scroll down the page
  useEffect(function () {
    function onScroll() {
      if (!bar.current) { return }
      var max = document.documentElement.scrollHeight - window.innerHeight
      var ratio = 0
      if (max > 0) { ratio = window.scrollY / max }
      bar.current.style.transform = 'scaleX(' + ratio + ')'
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return function () {
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // the big disc leans towards your mouse
  function tilt(e) {
    var box = e.currentTarget.getBoundingClientRect()
    var x = (e.clientX - box.left) / box.width - 0.5
    var y = (e.clientY - box.top) / box.height - 0.5
    e.currentTarget.style.setProperty('--mx', x.toFixed(3))
    e.currentTarget.style.setProperty('--my', y.toFixed(3))
  }

  function tiltReset(e) {
    e.currentTarget.style.setProperty('--mx', 0)
    e.currentTarget.style.setProperty('--my', 0)
  }

  // open this project's own repo if it has one, otherwise the default link
  function openRepo() {
    if (p.repo) {
      window.open(p.repo, '_blank')
    } else {
      openLink('repo', showMessage)
    }
  }

  // a design project has no demo video, so clicking its disc tells the visitor that
  function noVideo() {
    showMessage('Sorry, a demo video is not available for Designing projects.')
  }

  // open the video; the pop-up grows out of the spot you clicked
  function openVideo(e) {
    var x = window.innerWidth / 2
    var y = window.innerHeight / 2
    if (e && e.currentTarget) {
      var box = e.currentTarget.getBoundingClientRect()
      x = box.left + box.width / 2
      y = box.top + box.height / 2
    }
    setPlayer({ x: Math.round(x), y: Math.round(y) })
  }

  // the tools, as small chips
  var chips = []
  for (var t = 0; t < p.tools.length; t++) {
    chips.push(<span className="pdx-chip" key={t}>{p.tools[t]}</span>)
  }

  // photos of the project (only some projects have them)
  var photoList = []
  if (p.photos) {
    for (var q = 0; q < p.photos.length; q++) {
      photoList.push(
        <figure key={q}>
          <img src={p.photos[q].src} alt={p.photos[q].alt} loading="lazy" />
          <figcaption>{p.photos[q].caption}</figcaption>
        </figure>
      )
    }
  }

  // the steps of how I made it
  var steps = []
  for (var s = 0; s < p.process.length; s++) {
    steps.push(
      <li className="pdx-step fade" key={s}>
        <span className="pdx-num">{pad(s + 1)}</span>
        <p>{p.process[s]}</p>
      </li>
    )
  }

  return (
    <main className="pdx">
      <div className="pdx-progress" ref={bar} aria-hidden="true"></div>

      <section className="pdx-hero" ref={hero} onMouseMove={tilt} onMouseLeave={tiltReset}>
        <div className={'pdx-glow ' + p.color} aria-hidden="true"></div>

        <div className="pdx-text">
          <Link className="pdx-back" to="/projects" data-cursor="BACK">← all projects</Link>
          <span className="pdx-count">{pad(p.id)} / {pad(projects.length)}</span>
          {p.award ? <Link className="pdx-award" to="/achievements" data-cursor="VIEW">★ {p.award}</Link> : null}
          <h1 className="pdx-title"><span>{p.title}</span></h1>
          <p className="pdx-summary">{p.summary}</p>

          <dl className="pdx-meta">
            <div><dt>Role</dt><dd>{p.role}</dd></div>
            <div><dt>Status</dt><dd>{p.status}</dd></div>
            <div><dt>Type</dt><dd>{typeNames[p.type]}</dd></div>
          </dl>

          <div className="pdx-chips">{chips}</div>

          <div className="buttons">
            {p.repo || p.type !== 'design' ? <button className="btn" onClick={openRepo}>GitHub repo</button> : null}
            {p.demo ? <button className="btn" onClick={function () { window.open(p.demo, '_blank') }}>Live demo</button> : null}
            {showVideo ? (
              <button className="btn-watch" onClick={openVideo} data-cursor="PLAY">
                <span className="bw-icon"><i></i></span>
                <span className="bw-text"><b>Watch the demo</b><small>{p.video ? 'Play the video' : 'Video coming soon'}</small></span>
              </button>
            ) : null}
          </div>
        </div>

        <div className="pdx-stage">
          <button className="pdx-disc" onClick={showVideo ? openVideo : noVideo} data-cursor={showVideo ? 'PLAY' : undefined} aria-label={showVideo ? 'Watch the ' + p.title + ' demo video' : p.title}>
            <span className={'disc-face pdx-face ' + p.color + (p.cover ? ' has-cover' : '')} style={p.cover ? { backgroundImage: 'url(' + p.cover + ')' } : null}></span>
            <span className="disc-hole"></span>
            {showVideo ? <span className="pdx-play"><i></i></span> : null}
            <span className="pdx-label">{p.code}</span>
            <svg className="ring" viewBox="0 0 100 100" aria-hidden="true">
              <path pathLength="1" d="M52 3 C80 1 98 22 97 50 C96 79 74 98 47 97 C20 96 3 76 4 49 C5 22 26 5 54 4 C60 3.5 64 4 67 6" />
            </svg>
          </button>
          {showVideo ? <span className="pdx-hint" aria-hidden="true">▶ click the disc to watch</span> : null}
        </div>

        <span className="pdx-scroll">scroll ↓</span>
      </section>

      <section className="pdx-sec wrap">
        <p className="pdx-label-small">01 / Overview</p>
        <p className="pdx-big fade">{p.overview}</p>
      </section>

      <section className="pdx-sec wrap">
        <p className="pdx-label-small">02 / How I made it</p>
        <ol className="pdx-steps">{steps}</ol>
      </section>

      <section className="pdx-sec wrap">
        <p className="pdx-label-small">03 / Outcome</p>
        <div className={'pdx-outcome fade ' + p.color}>
          <span className="sp-star"></span>
          <p>{p.outcome}</p>
        </div>
      </section>

      {p.photos ? (
        <section className="pdx-sec wrap">
          <p className="pdx-label-small">04 / Photos</p>
          <div className={'ac-gallery pdx-gallery' + (p.photos.length > 3 ? ' wide' : '')}>{photoList}</div>
        </section>
      ) : null}

      <section className="pdx-next wrap">
        <Link className={'pdx-nextcard ' + next.color} to={'/projects/' + next.id} data-cursor="NEXT">
          <span>Next project</span>
          <b>{next.title}</b>
          <em>→</em>
        </Link>
        <Link className="pdx-prev" to={'/projects/' + prev.id}>← previous: {prev.title}</Link>
      </section>

      {player ? <VideoModal project={p} from={player} onClose={function () { setPlayer(null) }} /> : null}
    </main>
  )
}

function ProjectDetail({ showMessage }) {
  // the number in the address, like /projects/2
  var params = useParams()
  var id = parseInt(params.id)
  if (isNaN(id) || id < 1 || id > projects.length) {
    id = 1
  }

  // key={id} makes React start fresh for each project
  return <ProjectBody key={id} id={id} showMessage={showMessage} />
}

export default ProjectDetail
