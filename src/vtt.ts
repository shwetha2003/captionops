import type { Cue } from './data'

export function timestamp(seconds: number) {
  const milliseconds = Math.round(seconds * 1000)
  const part = (value: number, width = 2) => String(value).padStart(width, '0')
  return `${part(Math.floor(milliseconds / 3600000))}:${part(Math.floor(milliseconds / 60000) % 60)}:${part(Math.floor(milliseconds / 1000) % 60)}.${part(milliseconds % 1000, 3)}`
}

export function exportVtt(cues: Cue[]) {
  return 'WEBVTT\n\n' + cues.map(cue =>
    `${cue.id}\n${timestamp(cue.start)} --> ${timestamp(cue.end)}\n${cue.text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replace(/\n\s*\n/g, '\n')}\n`
  ).join('\n')
}
