import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { skills, projects, moments, heroRoles } from '../data.js'
import { usePageTitle } from '../hooks.js'
import { bootDone, reduceMotion } from '../utils.js'
import BootScreen from '../components/BootScreen.jsx'
import ProjectGrid from '../components/ProjectGrid.jsx'
import DecodeText from '../components/DecodeText.jsx'
import Typer from '../components/Typer.jsx'
import CountUp from '../components/CountUp.jsx'
import HeroOrbit from '../components/HeroOrbit.jsx'

function Home() {
  usePageTitle('Lin Htut Win Alvin - Portfolio')

  // the opening animation starts when the loading screen closes, or when the warp jump opens on this page
  var [go, setGo] = useState(bootDone() && !document.body.classList.contains('warping'))
  var card = useRef(null)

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

  // the card leans a little towards the mouse
  function lean(e) {
    if (reduceMotion || !card.current) {
      return
    }
    var box = e.currentTarget.getBoundingClientRect()
    var mx = ((e.clientX - box.left) / box.width - 0.5) * 2
    var my = ((e.clientY - box.top) / box.height - 0.5) * 2
    card.current.style.setProperty('--mx', mx.toFixed(3))
    card.current.style.setProperty('--my', my.toFixed(3))
  }
  function leanReset() {
    if (card.current) {
      card.current.style.setProperty('--mx', '0')
      card.current.style.setProperty('--my', '0')
    }
  }

  var pills = []
  for (var i = 0; i < skills.length; i++) {
    pills.push(<li key={i}>{skills[i]}</li>)
  }

  return (
    <>
      <BootScreen />

      <main>
        <section className={go ? 'wrap hero go' : 'wrap hero'} onMouseMove={lean} onMouseLeave={leanReset}>
          <div>
            <span className="small-tag rv">LEVEL 2 · YEAR 2 STUDENT</span>
            <p className="hello rv" style={{ '--dl': '0.1s' }}>Hi there, I'm</p>
            <h1>
              <DecodeText text="Lin Htut Win" go={go} start={200} />{' '}
              <span className="name"><DecodeText text="Alvin" go={go} start={800} /></span>
            </h1>
            <div className="rv" style={{ '--dl': '1.3s' }}>
              <Typer lines={heroRoles} go={go} wait={1500} />
            </div>
            <p className="intro rv" style={{ '--dl': '1.1s' }}>I'm a Year 2 Diploma in IT student at Republic Polytechnic in Singapore. I like building websites and making them easy and nice to use. Right now I'm learning mobile app development and cloud app development, with a little bit of DevOps.</p>
            <div className="buttons rv" style={{ '--dl': '1.3s' }}>
              <Link className="btn" to="/projects"><span className="ico">▶</span> Explore my projects</Link>
              <Link className="btn btn-line" to="/contact"><span className="hand">👋</span> Say hello</Link>
            </div>
            <div className="stats rv" style={{ '--dl': '1.5s' }}>
              <div className="stat"><CountUp to={projects.length} go={go} start={1500} /><span>PROJECTS</span></div>
              <div className="stat"><CountUp to={skills.length} go={go} start={1500} /><span>TOOLS</span></div>
              <div className="stat"><CountUp to={moments.length} go={go} start={1500} /><span>ACHIEVEMENTS</span></div>
            </div>
          </div>
          <div className="hero-card" ref={card}>
            <aside className="ach-card">
              <HeroOrbit list={projects} go={go} />
              <h2>Achievements</h2>
              <Link className="ach-item" to="/achievements">🥈 BrainHack 2026 First Runner-up</Link>
              <Link className="ach-item" to="/achievements">🌐 Built Study Log (full-stack)</Link>
              <Link className="ach-item" to="/achievements">🎓 Year 2 at Republic Polytechnic</Link>
            </aside>
          </div>
        </section>

        <svg className="wave" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 35 C 240 80 480 0 720 35 S 1200 70 1440 25 V70 H0 Z" fill="#111830" /></svg>

        <div className="band">
          <section className="wrap section" style={{ paddingTop: '20px' }}>
            <h2 className="fade">What I work with</h2>
            <ul className="pills fade">{pills}</ul>
          </section>
        </div>

        <section className="wrap section">
          <h2 className="fade">Projects I'm proud of</h2>
          <p className="fade">Click a project to see the problem, how I built it and what happened. <Link to="/projects" style={{ color: 'var(--coral)' }}>See all projects</Link></p>
          <ProjectGrid type="all" maxCount={2} />
        </section>

        <svg className="wave" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 35 C 240 80 480 0 720 35 S 1200 70 1440 25 V70 H0 Z" fill="#111830" /></svg>

        <div className="band">
          <section className="wrap section" style={{ paddingTop: '20px' }}>
            <h2 className="fade">My journey so far</h2>
            <div className="journey-wrap fade">
              <svg className="line" viewBox="0 0 1100 130" preserveAspectRatio="none" aria-hidden="true"><path d="M183 27 C 330 27, 400 77, 550 77 S 770 27, 917 27" fill="none" stroke="#4C6FFF" strokeWidth="3" strokeDasharray="8 8" /></svg>
              <ol className="journey">
                <li><div className="dot">1</div><h3>Year 1: the basics</h3><p>I learned programming, databases and how websites work.</p></li>
                <li><div className="dot">2</div><h3>Year 2: real projects</h3><p>I built a library loan system and a supermarket app, and tried automation and data analytics.</p></li>
                <li><div className="dot">3</div><h3>Next: an internship</h3><p>I want to join a team and work on mobile or cloud app development.</p></li>
              </ol>
            </div>
          </section>
        </div>
      </main>
    </>
  )
}

export default Home
