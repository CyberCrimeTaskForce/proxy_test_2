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
  ['21', 'Opening night'],
  ['22', 'The competition begins'],
  ['23', 'Competition continues'],
  ['24', 'Finale'],
]

// Keep unreleased details out of the client bundle.
export const events = [
  {
    title: 'Code Games',
    lines: ['Solve puzzles with code.', 'Outthink the other teams.'],
  },
  {
    title: 'Build and Battle',
    lines: ['Build a bot for the arena.', 'See how it holds up in a duel.'],
  },
  {
    title: 'Agentic AI Hackathon',
    lines: ['Give an AI agent a goal.', 'Teach it to find its own way.'],
  },
] as const
