export const email = 'proxy.gecthrissur@gmail.com'
export const social = 'https://www.instagram.com/proxy.gec/'
export const locationLink =
  'https://www.google.com/maps/search/?api=1&query=Government+Engineering+College+Thrissur'
export const photos = [
  [49, 'PROXY ’24 kickoff'],
  [46, 'At the workbench'],
  [52, 'A moment between events'],
  [45, 'Certificate presentation'],
  [51, 'The core team'],
  [50, 'Gloria Opi Hall'],
  [48, 'The organising team'],
] as const
export const sponsors = [
  [81, 'QBurst'],
  [83, 'KeyValue'],
  [85, 'SIDBI'],
  [87, 'RedTeam Hacker Academy'],
] as const
export const days = [
  ['21', 'Opening night', 'Inauguration and cultural kickoff'],
  ['22', 'The arena opens', '36-hour flagship series begins · Tech Expo'],
  [
    '23',
    'On campus',
    'Paper presentations · Workshops · Competitions · Alumni meet',
  ],
  ['24', 'Finale', 'Flagship finals and closing ceremony'],
]
export const milestones = [
  ['22 Dec', 'Volunteer call and poster launch'],
  ['01 Jan', 'Flagship registration opens'],
  ['02 Jan', 'Tech Expo and research submissions open'],
  ['07 Jan', 'PROXY film premiere'],
  ['16 Jan', 'Expo and research submissions close'],
]
export interface FestEvent {
  title: string
  category: 'Flagship' | 'Showcase' | 'Sessions' | 'Culture'
  date: string
  summary: string
  description: string
  registrationUrl?: string
}
export const events: FestEvent[] = [
  {
    title: 'Code Games',
    category: 'Flagship',
    date: '22–24 Jan',
    summary: 'Claim territory with code.',
    description:
      'Solve computer science puzzles to capture territory. Plan each move with your team and use logic to outplay the other side.',
  },
  {
    title: 'Build and Battle',
    category: 'Flagship',
    date: '22–24 Jan',
    summary: 'Engineer a bot for the arena.',
    description:
      'Develop a bot that can make its own decisions. Put its strategy to the test in a head-to-head match against other teams.',
  },
  {
    title: 'Agentic AI Hackathon',
    category: 'Flagship',
    date: '22–24 Jan',
    summary: 'Design an autonomous agent.',
    description:
      'Take a problem from the brief to a working AI system. Show how your agent breaks a task into steps and acts on the results.',
  },
  {
    title: 'Tech Expo',
    category: 'Showcase',
    date: '22 Jan',
    summary: 'Bring a working prototype.',
    description:
      'Exhibit an engineering project on campus. Show visitors what you built, the problem it solves and how you tested it. Submissions run from 2 to 16 January.',
  },
  {
    title: 'Research Article Competition',
    category: 'Showcase',
    date: '23 Jan',
    summary: 'Present your research.',
    description:
      'Share your findings in an original research article. Shortlisted authors present their work at GEC Thrissur. Submissions run from 2 to 16 January.',
  },
  {
    title: 'Workshops',
    category: 'Sessions',
    date: '23 Jan',
    summary: 'Try a new tool in the lab.',
    description:
      'Join a guided technical session and work through practical exercises with other students. Topics and individual workshop times will be announced.',
  },
  {
    title: 'Technical Competitions',
    category: 'Sessions',
    date: '23 Jan',
    summary: 'Race the clock.',
    description:
      'Four technical challenges test programming speed, logical reasoning and creative problem solving. Individual challenge rules will follow.',
  },
  {
    title: 'Talk Sessions',
    category: 'Sessions',
    date: 'Time to be announced',
    summary: 'Hear from industry practitioners.',
    description:
      'Join engineers and technology leaders for conversations about emerging technologies and career paths. Speaker announcements will be posted on PROXY’s Instagram.',
  },
  {
    title: 'Pro-Night',
    category: 'Culture',
    date: 'Time to be announced',
    summary: 'Live music on campus.',
    description:
      'Meet the rest of the festival crowd for a night of live performances at GEC Thrissur. The artist lineup and entry details will follow.',
  },
]
