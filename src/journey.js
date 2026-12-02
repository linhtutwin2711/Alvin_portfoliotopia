// The 5 pages in the order you travel through them when you keep scrolling
export var journeyPages = [
  { path: '/', name: 'Home' },
  { path: '/about', name: 'About' },
  { path: '/projects', name: 'Projects' },
  { path: '/achievements', name: 'Achievements' },
  { path: '/contact', name: 'Contact' }
];

// Which page of the journey is this address? (-1 = not one of the 5, like a project detail page)
export function journeyIndex(pathname) {
  var clean = pathname;
  if (clean.length > 1 && clean.charAt(clean.length - 1) === '/') {
    clean = clean.slice(0, clean.length - 1);
  }
  for (var i = 0; i < journeyPages.length; i++) {
    if (journeyPages[i].path === clean) {
      return i;
    }
  }
  return -1;
}

// A page with its own scrolling (the discs, the spiral) calls this when the visitor keeps
// scrolling and the page has nothing more to show. dir: 1 = forward, -1 = back.
export function pushJourney(dir, amount) {
  window.dispatchEvent(new CustomEvent('journeypush', { detail: { dir: dir, amount: amount } }));
}
