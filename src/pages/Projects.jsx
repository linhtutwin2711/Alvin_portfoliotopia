import { projects } from '../data.js'
import { usePageTitle } from '../hooks.js'
import ProjectDiscs from '../components/ProjectDiscs.jsx'

// The Projects page: all my projects as discs. Scroll, drag or click to move through them.
function Projects() {
  usePageTitle('Projects - Lin Htut Win Alvin')

  return (
    <main className="pd-main">
      <ProjectDiscs list={projects} />
    </main>
  )
}

export default Projects
