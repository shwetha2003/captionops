import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import { dateLabel, seed } from './data'

function BootstrapBaseline() {
  return <>
    <nav className="navbar bg-dark navbar-dark"><div className="container"><span className="navbar-brand">CaptionOps</span><a className="btn btn-outline-light btn-sm" href="./">Open Tailwind workspace</a></div></nav>
    <main className="container py-5">
      <h1>Project queue</h1>
      <p className="text-secondary">Bootstrap baseline using the same sample projects.</p>
      <div className="table-responsive"><table className="table table-striped table-bordered align-middle">
        <thead><tr>{['Project', 'Collection', 'Language', 'Status', 'Assignee', 'Due'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{seed.map(project => <tr key={project.id}><th scope="row">{project.title}</th><td>{project.collection}</td><td>{project.language}</td><td><span className="badge text-bg-secondary">{project.status}</span></td><td>{project.owner}</td><td>{dateLabel(project.due)}</td></tr>)}</tbody>
      </table></div>
    </main>
  </>
}
createRoot(document.getElementById('root')!).render(<BootstrapBaseline />)
