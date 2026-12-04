import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { bubbles, softSkills, certs } from '../data.js'
import { usePageTitle } from '../hooks.js'

// my story, told as game levels
var levels = [
  { tag: 'LVL 1', title: 'Year 1: the basics', text: 'I learned programming, databases and how websites work.', state: 'done' },
  { tag: 'LVL 2 · NOW', title: 'Year 2 Sem 2: real projects', text: 'I build web apps, mobile apps, UI/UX designs and games, and I use DevOps tools like Ansible and Docker. I also joined Trident-X, a robotics challenge outside my diploma.', state: 'now' },
  { tag: 'LVL 3', title: 'Next: an internship', text: 'I want to join a team and work on mobile or cloud app development.', state: 'locked' }
]

// The credentials box (looks like a game save file)
function Vault() {
  var done = 0
  var now = 0
  var items = []
  for (var i = 0; i < certs.length; i++) {
    var c = certs[i]
    var mark = ''
    if (c.state === 'done') { mark = '✓'; done++ }
    if (c.state === 'now') { now++ }
    items.push(
      <li className={'cert ' + c.state} key={i}>
        <span className="cert-tag">{c.tag}</span>
        <div className="cert-text"><b>{c.title}</b><small>{c.by}</small></div>
        <span className="cert-mark">{mark}</span>
      </li>
    )
  }
  // a finished one counts fully, one in progress counts half
  var percent = ((done + now / 2) / certs.length) * 100

  return (
    <section className="vault" aria-label="Credentials">
      <div className="vault-top">
        <span className="vault-file">CERTS.DAT</span>
        <span className="vault-count" id="vault-count">{done + ' earned · ' + now + ' in progress'}</span>
      </div>
      <h3>Credentials</h3>
      <div className="vault-bar" aria-hidden="true"><i id="vault-fill" style={{ width: percent + '%' }}></i></div>
      <ul className="vault-list" id="vault-list">{items}</ul>
    </section>
  )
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
              <Link className="btn btn-line" to="/contact">Get in touch</Link>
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
            <div className="buttons"><Link className="btn" to="/contact">Let's talk</Link><Link className="btn btn-line" to="/projects">See my projects</Link></div>
          </section>

        </div>
      </div>
    </main>
  )
}

export default About
