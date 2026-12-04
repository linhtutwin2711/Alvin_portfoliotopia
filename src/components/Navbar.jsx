import { Link, NavLink, useLocation } from 'react-router-dom'

// The menu on every page: the logo (top left), a "Say hello" button (top right, opens the hello pop-up)
// and a round pill menu at the bottom. It looks the same on every page, like on the Home wall.
// There is no Contact link in the pill menu because the "Say hello" button already opens the hello pop-up.
// the Say hello button opens the pop-up (HelloPopup.jsx)
function openHello() {
  window.dispatchEvent(new Event('openhello'))
}

function Navbar() {
  var location = useLocation()

  // NavLink adds the "active" class (and aria-current) for the page you are on.
  // "end" on Home stops it from being active on every page.
  return (
    <>
      <Link className="gn-logo" to="/" aria-label="Lin Htut Win Alvin - home">
        <img src="/images/logo-clean.png" alt="Lin Htut Win Alvin logo" />
      </Link>

      {location.pathname !== '/contact' ? (
        <button type="button" className="gn-talk" onClick={openHello}>Say hello</button>
      ) : null}

      <nav className="gn-nav" aria-label="Main menu">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/projects">Projects</NavLink>
        <NavLink to="/achievements">Achievements</NavLink>
      </nav>
    </>
  )
}

export default Navbar
