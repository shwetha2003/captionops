import media from './media.json'

export type Status = 'In review' | 'Needs edits' | 'Approved'
export type Cue = { id: number; start: number; end: number; text: string }
export type Project = {
  id: keyof typeof media; title: string; collection: string; locale: string; language: string
  owner: string; initials: string; status: Status; due: string; cues: Cue[]
}
const projects: Omit<Project, 'cues'>[] = [
  { id: 'mountain', title: 'Field Notes: Across the Valley', collection: 'Brand stories', locale: 'EN', language: 'English', owner: 'Mia Chen', initials: 'MC', status: 'In review', due: '2026-12-08' },
  { id: 'city', title: 'City at Dusk', collection: 'Social campaigns', locale: 'EN', language: 'English', owner: 'Alex Rivera', initials: 'AR', status: 'Needs edits', due: '2026-12-09' },
  { id: 'ocean', title: 'The Scenic Route', collection: 'Brand stories', locale: 'EN', language: 'English', owner: 'Mia Chen', initials: 'MC', status: 'Approved', due: '2026-12-10' },
  { id: 'studio', title: 'Inside the Studio', collection: 'Product education', locale: 'EN', language: 'English', owner: 'Nina Park', initials: 'NP', status: 'In review', due: '2026-12-11' },
  { id: 'forest', title: 'A Walk Through the Canopy', collection: 'Brand stories', locale: 'EN', language: 'English', owner: 'Alex Rivera', initials: 'AR', status: 'In review', due: '2026-12-14' },
  { id: 'desert', title: 'Desert Light', collection: 'Social campaigns', locale: 'EN', language: 'English', owner: 'Nina Park', initials: 'NP', status: 'Approved', due: '2026-12-15' },
]
export const seed: Project[] = projects.map(project => ({
  ...project,
  cues: media[project.id].map((text, i) => ({ id: i + 1, start: i * 4, end: (i + 1) * 4, text })),
}))
declare global { interface Window { captionOpsMedia?: Record<string, string> } }
export const asset = (id: Project['id'], format: 'jpg' | 'mp4') => {
  const name = `${id}.${format}`
  return window.captionOpsMedia?.[name] ?? `${import.meta.env.BASE_URL}media/${name}`
}
export const dateLabel = (due: string) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(due))
export const statuses: Status[] = ['In review', 'Needs edits', 'Approved']
