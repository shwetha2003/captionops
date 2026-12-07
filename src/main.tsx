import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowLeft, ArrowUpRight, Captions, Check, ChevronDown, ChevronRight, CircleAlert, Clapperboard, ClipboardCheck, Download, Film, Layers, Search, Video } from 'lucide-react'
import { asset, dateLabel, seed, statuses, type Project, type Status } from './data'
import { exportVtt, timestamp } from './vtt'
import './style.css'

const storageKey = 'captionops-projects-v1'
const statusStyles: Record<Status, string> = {
  'In review': 'bg-blue-50 text-blue-800',
  'Needs edits': 'bg-amber-50 text-amber-900',
  Approved: 'bg-emerald-50 text-emerald-800',
}
const statusIcons = { 'In review': ClipboardCheck, 'Needs edits': CircleAlert, Approved: Check }

function readProjects(): Project[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (Array.isArray(saved)) {
      return seed.map(project => {
        const match = saved.find(entry => entry?.id === project.id)
        if (!match || !statuses.includes(match.status) || !Array.isArray(match.cues) || match.cues.length !== project.cues.length) return project
        return { ...project, status: match.status, cues: project.cues.map((cue, i) => ({
          ...cue, text: typeof match.cues[i]?.text === 'string' ? match.cues[i].text : cue.text,
        })) }
      })
    }
  } catch { /* Use the supplied demo data if browser storage is unavailable. */ }
  return seed
}

function StatusBadge({ status }: { status: Status }) {
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}>
    <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />{status}
  </span>
}

function ProjectTitle({ project }: { project: Project }) {
  return <span className="flex min-w-0 items-center gap-3.5">
    <img src={asset(project.id, 'jpg')} alt="" className="h-11 w-16 shrink-0 rounded-md object-cover" />
    <span className="min-w-0"><span className="block font-semibold text-ink">{project.title}</span><span className="mt-0.5 block text-xs font-normal text-muted">{project.collection}</span></span>
  </span>
}

function Owner({ project }: { project: Project }) {
  const color = project.initials === 'MC' ? 'bg-violet-100 text-violet-900' : project.initials === 'AR' ? 'bg-orange-100 text-orange-900' : 'bg-teal-100 text-teal-900'
  return <span className="inline-flex items-center gap-2 whitespace-nowrap"><span aria-hidden="true" className={`grid size-7 place-items-center rounded-full text-[10px] font-bold ${color}`}>{project.initials}</span>{project.owner}</span>
}

function Queue({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Status | 'All projects'>('All projects')
  const [reverse, setReverse] = useState(false)
  const filtered = projects.filter(project => (filter === 'All projects' || project.status === filter)
    && [project.title, project.owner, project.collection, project.language].some(value => value.toLowerCase().includes(query.trim().toLowerCase())))
    .sort((a, b) => reverse ? b.due.localeCompare(a.due) : a.due.localeCompare(b.due))
  const counts = ['All projects', ...statuses] as const

  return <>
    <section className="relative isolate overflow-hidden rounded-2xl bg-shell px-6 py-9 text-white sm:px-9 sm:py-11">
      <img className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-[center_45%] sm:w-[70%]" src={asset('mountain', 'jpg')} alt="" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#111a27_5%,#111a27ed_38%,#111a2763_100%)]" />
      <div className="mb-4 flex items-center gap-2 text-xs font-semibold tracking-wider text-blue-200 uppercase"><Clapperboard size={16} /> Localization workspace</div>
      <h1 className="text-3xl font-bold tracking-tight sm:text-[42px] sm:leading-tight">Project queue</h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-200 sm:text-base">Review captions, track approvals, and export finished subtitle files.</p>
    </section>

    <section aria-label="Project status overview" className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {counts.map(label => {
        const Icon = label === 'All projects' ? Layers : statusIcons[label]
        const iconStyle = label === 'All projects' ? 'bg-slate-100 text-slate-700' : statusStyles[label]
        return <button key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}
          className={`panel flex min-w-0 items-center gap-3 p-3 text-left hover:border-blue-300 sm:p-4 ${filter === label ? 'border-blue-300' : ''}`}>
          <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${iconStyle}`}><Icon size={19} /></span>
          <span><span className="block text-xs font-medium text-muted sm:text-sm">{label}</span><span className="block text-xl leading-tight font-bold">{label === 'All projects' ? projects.length : projects.filter(p => p.status === label).length}</span></span>
        </button>
      })}
    </section>

    <section aria-labelledby="projects-heading" className="panel mt-5">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div><h2 id="projects-heading" className="text-lg font-bold">Projects</h2><p role="status" className="mt-0.5 text-sm text-muted">{filtered.length} of {projects.length} projects</p></div>
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <label className="relative min-w-36 grow"><span className="sr-only">Search projects</span><Search size={16} className="pointer-events-none absolute top-2.5 left-3 text-muted" /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search projects…" className="control w-full pl-9 sm:w-52" /></label>
          <label className="relative"><span className="sr-only">Filter by status</span><select value={filter} onChange={e => setFilter(e.target.value as typeof filter)} className="control h-full appearance-none pr-8"><option value="All projects">All statuses</option>{statuses.map(status => <option key={status}>{status}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute top-3 right-2.5 text-muted" /></label>
          <button aria-label={reverse ? 'Sort due date ascending' : 'Sort due date descending'} title="Sort by due date" className="control hover:bg-canvas" onClick={() => setReverse(!reverse)}><ArrowDown size={16} className={reverse ? 'rotate-180' : ''} /></button>
        </div>
      </div>

      {filtered.length === 0 ? <div className="border-t border-line px-5 py-12 text-center"><Search className="mx-auto mb-3 text-muted" /><p className="font-semibold">No matching projects</p><button className="secondary mt-4" onClick={() => { setQuery(''); setFilter('All projects') }}>Clear filters</button></div> : <>
        <table className="hidden w-full text-left text-sm md:table">
          <thead className="border-y border-line bg-slate-50 text-xs font-semibold text-muted"><tr>
            <th scope="col" className="px-5 py-3">Project</th><th scope="col" className="px-3">Language</th><th scope="col" className="px-3">Status</th><th scope="col" className="px-3">Assignee</th><th scope="col" aria-sort={reverse ? 'descending' : 'ascending'} className="px-3 whitespace-nowrap">Due date</th><th scope="col"><span className="sr-only">Open</span></th>
          </tr></thead>
          <tbody className="divide-y divide-line">{filtered.map(project => <tr key={project.id} className="hover:bg-slate-50">
            <th scope="row" className="px-5 py-3"><a className="block rounded-md" href={`#review/${project.id}`}><ProjectTitle project={project} /></a></th>
            <td className="px-3">{project.language}</td><td className="px-3"><StatusBadge status={project.status} /></td><td className="px-3"><Owner project={project} /></td><td className="px-3 whitespace-nowrap">{dateLabel(project.due)}</td>
            <td className="pr-4"><a href={`#review/${project.id}`} aria-label={`Open ${project.title}`} className="grid size-8 place-items-center rounded-md text-muted hover:bg-blue-50 hover:text-accent"><ChevronRight size={17} /></a></td>
          </tr>)}</tbody>
        </table>
        <ul className="divide-y divide-line border-t border-line md:hidden">{filtered.map(project => <li key={project.id} className="p-4">
          <a href={`#review/${project.id}`} className="flex items-center justify-between gap-2 rounded-lg"><ProjectTitle project={project} /><ChevronRight size={17} className="shrink-0 text-muted" /></a>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted"><StatusBadge status={project.status} /><span>{project.locale} · {dateLabel(project.due)}</span><Owner project={project} /></div>
        </li>)}</ul>
      </>}
    </section>
  </>
}

function Review({ project, update }: { project: Project; update: (project: Project) => boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const edit = useRef<HTMLTextAreaElement>(null)
  const [index, setIndex] = useState(0)
  const [draft, setDraft] = useState<string | null>(null)
  const [time, setTime] = useState(0)
  const [message, setMessage] = useState('')
  const [showCaptions, setShowCaptions] = useState(true)
  const cue = project.cues[index]
  const active = project.cues.find(item => item.start <= time && time < item.end)
  const draftChanged = draft !== null && draft.trim() !== cue.text
  const shortcuts = 'Alt+ArrowUp Alt+ArrowDown'
  const selectCue = (i: number) => {
    if (draftChanged) { setMessage('Save or cancel your edit before switching captions.'); return }
    setIndex(i)
    setDraft(null)
    setMessage('')
    if (video.current) video.current.currentTime = project.cues[i].start
    setTime(project.cues[i].start)
  }
  function saveCaption() {
    const text = draft?.trim()
    if (!text) return
    const changed = text !== cue.text
    const saved = !changed || update({ ...project, status: 'In review', cues: project.cues.map(item => item.id === cue.id ? { ...item, text } : item) })
    setDraft(null)
    setMessage(saved ? 'Caption saved.' : 'Caption updated for this session. Browser storage is unavailable.')
  }
  function setStatus(status: Status) {
    const saved = update({ ...project, status })
    setMessage(saved ? `Project marked ${status.toLowerCase()}.` : 'Status updated for this session. Browser storage is unavailable.')
  }
  function download() {
    const url = URL.createObjectURL(new Blob([exportVtt(project.cues)], { type: 'text/vtt;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${project.id}-${project.locale.toLowerCase()}.vtt`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage('WebVTT export ready.')
  }
  useEffect(() => { if (draft !== null) edit.current?.focus() }, [draft !== null])
  useEffect(() => {
    if (!draftChanged) return
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [draftChanged])

  return <div onKeyDown={event => {
    if (!event.altKey || !['ArrowUp', 'ArrowDown'].includes(event.key) || event.target instanceof HTMLTextAreaElement) return
    event.preventDefault()
    selectCue(Math.max(0, Math.min(project.cues.length - 1, index + (event.key === 'ArrowUp' ? -1 : 1))))
  }}>
    <a href="#" onClick={event => { event.preventDefault(); if (!draftChanged || window.confirm('Leave this review and discard the unsaved edit?')) location.hash = '' }} className="mb-4 inline-flex items-center gap-2 rounded text-sm font-semibold text-accent"><ArrowLeft size={16} /> Project queue</a>
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div><div className="mb-2 flex flex-wrap items-center gap-2 text-sm text-muted"><StatusBadge status={project.status} /><span>{project.collection} · {project.language}</span></div><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{project.title}</h1></div>
      <button className="secondary" disabled={draftChanged} onClick={download}><Download size={16} /> Export WebVTT</button>
    </div>
    <div className="grid items-start gap-5 lg:grid-cols-[1.15fr_1fr]">
      <section aria-label="Video preview" className="panel overflow-hidden">
        <div className="flex items-center justify-between gap-2 p-4"><h2 className="flex items-center gap-2 font-bold"><Video size={19} /> Video preview</h2><button className="secondary py-1.5" aria-pressed={showCaptions} onClick={() => setShowCaptions(!showCaptions)}><Captions size={17} /> Captions</button></div>
        <div className="relative bg-black">
          <video ref={video} controls playsInline preload="metadata" poster={asset(project.id, 'jpg')} src={asset(project.id, 'mp4')} onTimeUpdate={e => setTime(e.currentTarget.currentTime)} className="aspect-video w-full" aria-label={project.title} />
          {showCaptions && active && <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 bottom-14 text-center"><span className="rounded bg-black/85 px-2 py-1 text-xs leading-6 text-white sm:text-sm">{active.text}</span></div>}
        </div>
        <div className="flex flex-wrap justify-between gap-2 border-t border-line px-4 py-3 text-sm text-muted"><Owner project={project} /><span>Due {dateLabel(project.due)}</span></div>
      </section>
      <section aria-labelledby="cue-heading" className="panel">
        <div className="flex items-center justify-between gap-2 border-b border-line p-4"><h2 id="cue-heading" className="font-bold">Caption timeline</h2><span className="text-sm text-muted">{project.cues.length} captions</span></div>
        <ol className="divide-y divide-line">{project.cues.map((item, i) => <li key={item.id}>
          <button aria-label={`Caption ${item.id}, ${timestamp(item.start)}, ${item.text}`} aria-current={index === i ? 'true' : undefined} aria-keyshortcuts={shortcuts} className={`flex w-full gap-3 px-4 py-3.5 text-left text-sm hover:bg-slate-50 ${index === i ? 'bg-blue-50' : ''}`} onClick={() => selectCue(i)}>
            <span className="shrink-0 font-mono text-xs leading-5 font-semibold text-accent">{timestamp(item.start).slice(3, 8)}</span><span>{item.text}</span>
          </button>
        </li>)}</ol>
        <div className="border-t border-line p-4">
          {draft === null ? <button className="secondary" onClick={() => setDraft(cue.text)}>Edit caption {cue.id}</button> : <form onSubmit={event => { event.preventDefault(); saveCaption() }}>
            <label className="block text-sm font-semibold" htmlFor="caption-text">Caption {cue.id} text</label>
            <textarea ref={edit} className="control mt-2 min-h-24 w-full" id="caption-text" value={draft} onChange={e => setDraft(e.target.value)} maxLength={250} required />
            <div className="mt-2 flex flex-wrap gap-2"><button className="primary" disabled={!draft.trim()}>Save caption</button><button type="button" className="secondary" onClick={() => { setDraft(null); setMessage('Edit canceled.') }}>Cancel</button></div>
          </form>}
        </div>
      </section>
    </div>
    <section aria-labelledby="approval-heading" className="panel mt-5 flex flex-wrap items-center justify-between gap-3 p-4">
      <div><h2 id="approval-heading" className="font-bold">Review decision</h2><p className="mt-1 text-sm text-muted">An edit reopens the project for review.</p></div>
      <div className="flex flex-wrap gap-2"><button className="secondary" disabled={draftChanged || project.status === 'Needs edits'} onClick={() => setStatus('Needs edits')}>Request edits</button><button className="primary" disabled={draftChanged || project.status === 'Approved'} onClick={() => setStatus('Approved')}><Check size={17} /> Approve captions</button></div>
    </section>
    <p role="status" className="mt-3 min-h-5 text-sm text-muted">{message}</p>
  </div>
}

function App() {
  const [projects, setProjects] = useState(readProjects)
  const [route, setRoute] = useState(() => location.hash)
  useEffect(() => {
    const navigate = () => { setRoute(location.hash); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  const project = projects.find(item => route === `#review/${item.id}`)
  function update(project: Project) {
    const next = projects.map(item => item.id === project.id ? project : item)
    setProjects(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)); return true } catch { return false }
  }
  return <>
    <a href="#main" onClick={event => { event.preventDefault(); document.getElementById('main')?.focus() }} className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded focus:bg-white focus:p-3">Skip to content</a>
    <header className="bg-shell text-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        <a href="#" className="inline-flex items-center gap-2.5 rounded text-lg font-bold tracking-tight"><span className="grid size-8 place-items-center rounded-lg bg-blue-600"><Film size={18} /></span>CaptionOps</a>
        <span className="rounded-full border border-slate-600 px-3 py-1 text-xs font-medium text-slate-200">Demo workspace</span>
      </div>
    </header>
    <main id="main" tabIndex={-1} className="mx-auto max-w-7xl px-4 pt-5 pb-8 outline-none sm:px-8 sm:pt-7">
      {project ? <Review key={project.id} project={project} update={update} /> : <Queue projects={projects} />}
      <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-muted"><span>Changes are saved in this browser.</span>{!window.captionOpsMedia && <a className="inline-flex items-center gap-1 rounded font-semibold text-accent" href="./legacy.html">Bootstrap baseline <ArrowUpRight size={13} /></a>}</footer>
    </main>
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
