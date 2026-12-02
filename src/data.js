// ===== All the words and lists for the site live here =====
// Edit this file and every page updates.

// ----- My projects -----
// BrainHack 2026 photos (the files are in public/images). They are used on the BrainHack
// project page AND on the BrainHack achievement. The first one is the cover.
var brainhackPhotos = [
  { src: '/images/brainhack-award.jpg', alt: 'My team on stage holding the 1st Runner-up sign at BrainHack 2026', caption: 'On stage with the 1st Runner-up sign' },
  { src: '/images/brainhack-team.jpg', alt: 'My team at our desks during BrainHack 2026', caption: 'Our team at work during the event' },
  { src: '/images/brainhack-game.jpg', alt: 'The title screen of our game, Phishing Story', caption: 'Our game: Phishing Story' }
]

// RP Resource Centre screenshots (files are in public/images). Shown on its project page.
var rpPhotos = [
  { src: '/images/rp-home.jpg', alt: 'The RP Resource Centre home page with log in buttons for students and admins', caption: 'Home page: students and admins log in from here' },
  { src: '/images/rp-admin-inventory.jpg', alt: 'The admin inventory page showing each laptop model with its total, available, loaned and maintenance counts', caption: 'Admin: every laptop model with its stock (available, loaned, maintenance)' },
  { src: '/images/rp-admin-reports.jpg', alt: 'The admin reports page with a monthly loan trend chart, most borrowed models and most requested models', caption: 'Admin: reports on loan trends and the most requested models' },
  { src: '/images/rp-student-dashboard.jpg', alt: 'The student dashboard showing a current loan, its due date and quick actions', caption: 'Student dashboard: current loan, due date and quick actions' },
  { src: '/images/rp-notifications.jpg', alt: 'The student notifications page listing approvals, rejections and overdue fine alerts', caption: 'Student notifications: approvals, rejections and overdue alerts' }
]

export var projects = [
  {
    id: 1,
    code: 'Study Log',
    title: 'Study Log',
    type: 'web',
    color: 'c1',
    summary: 'A dashboard for logging study sessions, setting weekly goals and seeing how much I really studied.',
    role: 'Full-stack developer',
    status: 'Complete',
    tools: ['Node.js', 'EJS', 'MySQL'],
    overview: 'Students often lose track of how much they actually study. Study Log gives them one place to record sessions, set weekly targets and see their progress at a glance.',
    process: [
      'Asked classmates what annoyed them most. The answer was forgetting what they studied and for how long.',
      'Sketched a simple flow: log a session, view the week, change goals.',
      'Built the Express routes and the MySQL tables for users, sessions and goals.',
      'Made the EJS pages with clear progress bars and tested them with friends.'
    ],
    outcome: 'A working dashboard with login, session logging and weekly goal tracking. Testers said seeing their weekly total helped them study more regularly.'
  },
  {
    id: 2,
    code: 'GreenCommute',
    title: 'GreenCommute',
    type: 'web',
    color: 'c2',
    summary: 'A calculator that shows how much carbon your daily commute makes, and what a greener choice would save.',
    role: 'Front-end and UX',
    status: 'Complete',
    tools: ['JavaScript', 'UX', 'Data'],
    overview: 'Most people in Singapore never see the carbon cost of their daily trip. GreenCommute turns a few simple answers into a yearly number and suggests options like the MRT or cycling.',
    process: [
      'Looked up emission numbers for car, bus, MRT and cycling trips.',
      'Used a three-step form so it feels quick and not like homework.',
      'Wrote the calculation in plain JavaScript and showed results as easy comparisons.',
      'Tested it with users and changed the labels that confused them.'
    ],
    outcome: 'A responsive calculator that compares commute options side by side, so the greener choice is easy to see.'
  },
  {
    id: 3,
    code: 'Car Rental',
    title: 'Car Rental System',
    type: 'web',
    color: 'c3',
    summary: 'A rental website where customers can find cars, check dates and manage their bookings.',
    role: 'Full-stack developer',
    status: 'In progress',
    tools: ['Full stack', 'Database', 'Git'],
    overview: 'Renting a car should be as easy as ordering food. Customers can browse cars, check dates and manage bookings, while admins look after the cars.',
    process: [
      'Mapped out the booking steps for customers and for admins.',
      'Designed the database so the same car cannot be booked twice on the same dates.',
      'Built pages to add, view, edit and delete cars and bookings, with form checks.',
      'Used Git branches so new features did not break the main version.'
    ],
    outcome: 'Browsing and booking already work. Next I want to add a payment demo and an admin dashboard.'
  },
  {
    id: 4,
    code: 'BrainHack',
    title: 'BrainHack',
    type: 'uiux',
    color: 'c4',
    cover: '/images/brainhack-cover.jpg',
    summary: 'A hackathon idea that my team turned into a clickable prototype and pitched. We placed first runner-up in 2026.',
    role: 'UI/UX designer',
    status: 'Active',
    tools: ['Figma', 'UI/UX', 'Prototype'],
    overview: 'At BrainHack my team had to turn one idea into a pitch-ready prototype very quickly. I worked on the user flow and the screens.',
    process: [
      'Talked through the problem with the team and picked one main user.',
      'Drew the user journey on paper before opening Figma.',
      'Designed the key screens and linked them into a clickable prototype.',
      'Cleaned up the visuals and practised the demo for the pitch.'
    ],
    outcome: 'A clickable prototype and a pitch that explained the idea clearly. My team placed first runner-up at BrainHack 2026.',
    award: '1st Runner-up · BrainHack 2026',
    photos: brainhackPhotos
  },
  {
    id: 5,
    code: 'RP Resource Centre',
    title: 'RP Resource Centre',
    type: 'devops',
    color: 'c5',
    cover: '/images/rp-cover.jpg',
    summary: 'A team laptop-loan system for RP students and admins, with email alerts, automated tests and automatic deployment to AWS.',
    role: 'Automation and Ansible (team of 6)',
    status: 'Complete',
    tools: ['Node.js', 'Docker', 'Ansible', 'n8n', 'CI/CD'],
    repo: 'https://github.com/Thiha256/Devops-CA2',
    overview: 'The RP Resource Centre is a laptop-loan system for students and admins. Students request a laptop, admins approve and track the loans, and the system keeps a record of everything. I worked in a team of six, and my part was the automation: the email alerts and the Ansible setup.',
    process: [
      'Built the app with Node.js, Express, EJS and MySQL, then packaged it with Docker and docker-compose.',
      'Set up GitHub Actions to install, check the code, scan it with Trivy, run 42 tests and build the Docker image on every change.',
      'Added automatic deployment to an AWS EC2 server over SSH whenever the main branch is updated.',
      'Wrote the Ansible playbooks that set the server up the same way every time (my part).',
      'Built an n8n workflow that emails students when a loan is due soon and alerts admins when stock is low (my part).'
    ],
    outcome: 'The app runs in Docker on AWS, is checked by 42 automated tests, and deploys by itself whenever the team updates the main branch.',
    photos: rpPhotos
  }
];

// ----- My links. Paste your real links between the quotes. -----
export var myLinks = {
  github: 'https://github.com/linhtutwin2711',
  linkedin: 'https://www.linkedin.com/in/lin-htut-win-702b48363/',
  email: 'linhtutwin71@gmail.com',
  cv: '',
  repo: '',
  demo: ''
};

// ----- My credentials. Change this list when you earn a new one! -----
// state can be 'done' (earned), 'now' (working on it) or 'locked' (not yet)
export var certs = [
  { tag: '2026', title: 'BrainHack 2026: First Runner-up', by: 'BrainHack', state: 'done' },
  { tag: 'NOW',  title: 'Diploma in Information Technology', by: 'Republic Polytechnic', state: 'now' },
  { tag: '???',  title: 'Cloud app development', by: 'Currently learning', state: 'locked' },
  { tag: '???',  title: 'Mobile app development', by: 'Currently learning', state: 'locked' },
  { tag: '???',  title: 'DevOps basics', by: 'Learning a little bit', state: 'locked' }
];

// ----- Home page: the lines that get typed under my name (add or change any) -----
export var heroRoles = [
  'Full-stack web builder',
  'UI/UX designer in Figma',
  'DevOps explorer',
  'BrainHack 2026 first runner-up'
];

// ----- Home page: "What I work with" pills -----
export var skills = [
  'HTML & CSS', 'JavaScript', 'Node.js', 'Express', 'EJS', 'MySQL',
  'Supabase', 'Git', 'Docker', 'n8n', 'Ansible', 'Figma'
];

// ----- About page: bubbles (size is in pixels, learning = dashed circle) -----
export var bubbles = [
  { name: 'HTML & CSS', size: 130, learning: false },
  { name: 'JavaScript', size: 120, learning: false },
  { name: 'Node.js', size: 104, learning: false },
  { name: 'Express', size: 96, learning: false },
  { name: 'MySQL', size: 108, learning: false },
  { name: 'Git', size: 80, learning: false },
  { name: 'Figma', size: 92, learning: true },
  { name: 'Mobile Apps', size: 104, learning: true },
  { name: 'Cloud', size: 92, learning: true },
  { name: 'Docker', size: 92, learning: true },
  { name: 'Ansible', size: 92, learning: true },
  { name: 'n8n', size: 78, learning: true }
];

// ----- Achievements page -----
export var moments = [
  {
    top: '1st', bottom: 'runner-up',
    title: 'BrainHack 2026: First Runner-up',
    text: 'My team placed first runner-up at BrainHack 2026. We turned one idea into a pitch-ready prototype in a short time, and I worked on the user flow and the screens in Figma.',
    // photos for this moment (shared with the BrainHack project page)
    photos: brainhackPhotos
  },
  {
    top: 'Full', bottom: 'stack',
    title: 'Study Log is live',
    text: 'I built a full-stack study dashboard with login, session logging and weekly goals using Node.js, EJS and MySQL.'
  },
  {
    top: 'Level', bottom: '2',
    title: 'Year 2 at Republic Polytechnic',
    text: 'I moved into Year 2 and added automation, data analytics and DevNet to the things I can do.'
  }
];

// ----- Open a link (or say "coming soon" if it is empty) -----
export function openLink(name, showMessage) {
  var url = myLinks[name];
  if (url === '') {
    showMessage('Link coming soon!');
    return;
  }
  if (name === 'email') {
    window.location.href = 'mailto:' + url;
  } else {
    window.open(url, '_blank');
  }
}
