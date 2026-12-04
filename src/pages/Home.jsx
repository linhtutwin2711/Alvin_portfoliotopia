import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { projects } from '../data.js'
import { usePageTitle } from '../hooks.js'
import { bootDone } from '../utils.js'
import BootScreen from '../components/BootScreen.jsx'
import Wall from '../components/Wall.jsx'

var typeNames = { web: 'Web', uiux: 'UI/UX', devops: 'DevOps', robotics: 'Robotics', mobile: 'Mobile', design: 'Design' }

// Singapore time like 20:03
function getTime() {
  return new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Singapore', hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function Home() {
  usePageTitle('Lin Htut Win Alvin - Portfolio')

  // the opening animation starts when the loading screen closes, or when the warp jump opens on this page
  var [go, setGo] = useState(bootDone() && !document.body.classList.contains('warping'))
  var [time, setTime] = useState(getTime())
  var [filter, setFilter] = useState('all')
  var [filterOpen, setFilterOpen] = useState(false)
  var [view, setView] = useState('grid')

  useEffect(function () {
    if (go) {
      return
    }
    function onClosed() {
      setGo(true)
    }
    window.addEventListener('bootclosed', onClosed)
    window.addEventListener('warpreveal', onClosed)
    return function () {
      window.removeEventListener('bootclosed', onClosed)
      window.removeEventListener('warpreveal', onClosed)
    }
  }, [go])

  // the live clock
  useEffect(function () {
    var timer = setInterval(function () {
      setTime(getTime())
    }, 1000)
    return function () {
      clearInterval(timer)
    }
  }, [])

  // which projects are on the wall (the Filter button picks a type)
  var shown = []
  for (var i = 0; i < projects.length; i++) {
    if (filter === 'all' || projects[i].type === filter) {
      shown.push(projects[i])
    }
  }

  // the types that really exist, for the Filter buttons
  var types = ['all']
  for (var t = 0; t < projects.length; t++) {
    if (types.indexOf(projects[t].type) === -1) {
      types.push(projects[t].type)
    }
  }
  var chips = []
  for (var c = 0; c < types.length; c++) {
    chips.push(
      <button
        key={types[c]}
        className={filter === types[c] ? 'on' : ''}
        onClick={(function (type) {
          return function () {
            setFilter(type)
            setFilterOpen(false)
          }
        })(types[c])}
      >
        {types[c] === 'all' ? 'All' : typeNames[types[c]]}
      </button>
    )
  }

  var rows = []
  for (var r = 0; r < shown.length; r++) {
    var q = shown[r]
    rows.push(
      <Link key={q.id} to={'/projects/' + q.id} className="wh-row">
        {q.cover ? <span className="wh-media"><img src={q.cover} alt="" loading="lazy" /></span> : null}
        <span className="wh-num">{String(r + 1).padStart(2, '0')}</span>
        <span className="wh-name">{q.title}</span>
        <span className="wh-kind">{typeNames[q.type]}</span>
        <span className="wh-tools">{q.tools.join(' · ')}</span>
        <span className="wh-state">{q.status}</span>
      </Link>
    )
  }

  return (
    <>
      <BootScreen />

      <main>
        <section className={go ? 'wall-hero go' : 'wall-hero'}>
          <div className={view === 'list' ? 'wh-stage hide' : 'wh-stage'}>
            <Wall list={shown} go={go} />
          </div>
          <div className="wh-shade" aria-hidden="true"></div>

          {view === 'list' ? <div className="wh-list">{rows}</div> : null}

          <p className="wh-tag">Lin Htut Win Alvin is a Year 2 IT student building websites, apps and robot code.</p>
          <p className="wh-meta"><span>Singapore, SG</span><span>{time} GMT+8</span></p>

          <div className="wh-views" role="group" aria-label="How to show the projects">
            <button className={view === 'grid' ? 'on' : ''} onClick={function () { setView('grid') }} aria-label="Wall view">
              <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="5" height="5" rx="1" /><rect x="9" y="2" width="5" height="5" rx="1" /><rect x="2" y="9" width="5" height="5" rx="1" /><rect x="9" y="9" width="5" height="5" rx="1" /></svg>
            </button>
            <button className={view === 'list' ? 'on' : ''} onClick={function () { setView('list') }} aria-label="List view">
              <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3" width="12" height="2" rx="1" /><rect x="2" y="7" width="12" height="2" rx="1" /><rect x="2" y="11" width="12" height="2" rx="1" /></svg>
            </button>
          </div>

          <div className="wh-filter">
            {filterOpen ? <div className="wh-pop">{chips}</div> : null}
            <button className="wh-filter-btn" onClick={function () { setFilterOpen(!filterOpen) }} aria-expanded={filterOpen}>
              {filter === 'all' ? 'Filter' : typeNames[filter]}
            </button>
          </div>

          <span className="wh-hint" aria-hidden="true">
            <span className="wh-hint-mouse">✦ drag the wall · click a project to open it</span>
            <span className="wh-hint-touch">✦ swipe the wall · tap a project</span>
          </span>
        </section>

      </main>
    </>
  )
}

export default Home
