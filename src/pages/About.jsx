import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { bubbles, softSkills, certs, certificates } from '../data.js'
import { usePageTitle } from '../hooks.js'

// my story, told as game levels
var levels = [
  { tag: 'LVL 1', title: 'Year 1: the basics', text: 'I learned programming, databases and how websites work.', state: 'done' },
  { tag: 'LVL 2 · NOW', title: 'Year 2 Sem 2: real projects', text: 'I build web apps, mobile apps, UI/UX designs and games, and I use DevOps tools like Ansible and Docker. I also joined Trident-X, a robotics challenge outside my diploma.', state: 'now' },
  { tag: 'LVL 3', title: 'Next: an internship', text: 'I want to join a team and work on mobile or cloud app development.', state: 'locked' }
]

// The credentials box: the BrainHack award, then my 10 best certificates (each opens its PDF in a new tab)
// how many certificates show before the arrow is clicked
var FIRST_SHOWN = 3

function Vault() {
  var [open, setOpen] = useState(false)
  var awards = []
  for (var i = 0; i < certs.length; i++) {
    var c = certs[i]
    awards.push(
      <li className={'cert ' + c.state} key={i}>
        <span className="cert-tag">{c.tag}</span>
        <div className="cert-text"><b>{c.title}</b><small>{c.by}</small></div>
        <span className="cert-mark">✓</span>
      </li>
    )
  }

  // my 10 best certificates: same card style as the award, each one opens its PDF in a new tab
  var certItems = []
  var shown = open ? certificates.length : FIRST_SHOWN
  for (var k = 0; k < shown; k++) {
    var cert = certificates[k]
    certItems.push(
      <li key={k}>
        <a className="cert done" href={cert.file} target="_blank" rel="noopener noreferrer" title="Open the PDF" aria-label={'Open certificate: ' + cert.title}>
          <span className="cert-tag">{cert.date.slice(-4)}</span>
          <div className="cert-text"><b>{cert.title}</b><small>{cert.by + ' · ' + cert.date}</small></div>
          <span className="cert-mark">✓</span>
        </a>
      </li>
    )
  }

  return (
    <section className="vault" aria-label="Credentials">
      <h3>Credentials</h3>
      <ul className="vault-list" id="vault-list">{awards}{certItems}</ul>
      <button type="button" className={'vault-more' + (open ? ' open' : '')} onClick={function () { setOpen(!open) }} aria-expanded={open} aria-controls="vault-list">
        <span>{open ? 'Show fewer certificates' : 'Show ' + (certificates.length - FIRST_SHOWN) + ' more certificates'}</span>
        <i aria-hidden="true">▾</i>
      </button>
    </section>
  )
}

// 1 becomes 01, 2 becomes 02 ...
function pad2(n) {
  return n < 10 ? '0' + n : '' + n
}

// "Let's talk" opens the hello pop-up (HelloPopup.jsx), same as the Say hello button
function openHello() {
  window.dispatchEvent(new Event('openhello'))
}

function About({ showMessage }) {
  usePageTitle('About - Lin Htut Win Alvin')
  var grid = useRef(null)

  // the whole board leans a tiny bit towards the mouse (like the curved wall on Home)
  function onMove(e) {
    var box = grid.current.getBoundingClientRect()
    var x = (e.clientX - box.left) / box.width - 0.5
    var y = (e.clientY - box.top) / box.height - 0.5
    grid.current.style.setProperty('--ry', (x * 3).toFixed(2) + 'deg')
    grid.current.style.setProperty('--rx', (-y * 2).toFixed(2) + 'deg')
  }
  function onLeave() {
    grid.current.style.setProperty('--ry', '0deg')
    grid.current.style.setProperty('--rx', '0deg')
  }

  var levelItems = []
  for (var l = 0; l < levels.length; l++) {
    levelItems.push(
      <div className={'ab-lvl ' + levels[l].state} key={l}>
        <span className="ab-lvl-tag">{levels[l].tag}</span>
        <div><h3>{levels[l].title}</h3><p>{levels[l].text}</p></div>
      </div>
    )
  }

  // the programming languages and tools I have learnt
  var usedChips = []
  for (var i = 0; i < bubbles.length; i++) {
    usedChips.push(<li key={i}>{bubbles[i].name}</li>)
  }

  var softChips = []
  for (var k = 0; k < softSkills.length; k++) {
    softChips.push(<li key={k}>{softSkills[k]}</li>)
  }

  return (
    <main className="ab">
      <div className="ab-board" onMouseMove={onMove} onMouseLeave={onLeave}>
        <div className="ab-grid" ref={grid}>

          <section className="ab-tile ab-photo" data-hover>
            <span className="ab-top"><span>About</span><span>Year 2</span></span>
            <img src="/images/photo-about.jpg" alt="Photo of Lin Htut Win Alvin" />
            <span className="ab-caption">Lin Htut Win Alvin</span>
          </section>

          <section className="ab-tile ab-intro">
            <span className="ab-top"><span>Hello</span><span>Level 2 · IT student</span></span>
            <h1>I'm <span>Alvin.</span></h1>
            <p>I'm studying a Diploma in Information Technology at Republic Polytechnic, with a major in Full-Stack Development. I've learnt web app and mobile app development, UI/UX and games, and my favourite moment is when a rough idea finally starts working.</p>
            <div className="buttons">
              <a className="btn" href="/Alvin_Resume.pdf" target="_blank" rel="noopener noreferrer">Download Resume</a>
            </div>
          </section>

          <section className="ab-tile ab-facts">
            <span className="ab-top"><span>Quick facts</span><span>01</span></span>
            <dl className="ab-rows">
              <div><dt>Year</dt><dd>Year 2 · Sem 2</dd></div>
              <div><dt>Course</dt><dd>Diploma in IT</dd></div>
              <div><dt>Major</dt><dd>Full-Stack Dev</dd></div>
              <div><dt>School</dt><dd>Republic Poly</dd></div>
              <div><dt>Where</dt><dd>Singapore</dd></div>
            </dl>
          </section>

          <section className="ab-tile ab-why">
            <span className="ab-top"><span>Why a game theme?</span><span>02</span></span>
            <p>I see every project as another <em>level I've cleared.</em></p>
          </section>

          <section className="ab-tile ab-story">
            <span className="ab-top"><span>My story so far</span><span>03</span></span>
            {levelItems}
          </section>

          <section className="ab-tile ab-skills">
            <span className="ab-top"><span>What I work with</span><span>04</span></span>
            <div className="ab-group">
              <span className="ab-group-label">Programming and tools I've learnt</span>
              <ul className="ab-chips">{usedChips}</ul>
            </div>
            <div className="ab-group">
              <span className="ab-group-label">Soft skills</span>
              <ul className="ab-chips">{softChips}</ul>
            </div>
          </section>

          <section className="ab-tile ab-creds">
            <span className="ab-top"><span>Credentials</span><span>05</span></span>
            <Vault />
          </section>

          <section className="ab-tile ab-cta">
            <span className="ab-top"><span>What I'm looking for</span><span>06</span></span>
            <h2>An internship where I can build real apps.</h2>
            <p>I want to learn from a team and work on mobile or cloud app development, with a little bit of DevOps. I care about small things like spacing, colours and how an app feels to use.</p>
            <div className="buttons"><button type="button" className="btn" onClick={openHello}>Let's talk</button><Link className="btn btn-line" to="/projects">See my projects</Link></div>
          </section>

        </div>
      </div>
    </main>
  )
}

export default About
