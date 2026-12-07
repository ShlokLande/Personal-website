import Layout from '../components/Layout.jsx'
import PaperSheet from '../components/PaperSheet.jsx'
import { href } from '../lib/href.js'
import '../styles/writeup.css'

/* Served as 404.html by the static host for any URL that doesn't exist. */
export default function NotFound() {
  return (
    <Layout current="notfound">
      <PaperSheet className="writeup nf">
        <p className="wu-kicker">Error 404</p>
        <h1>This page isn&apos;t on the mat.</h1>
        <p className="wu-summary">The link may be old, or the address has a typo. These pages do exist:</p>
        <ul className="nf-links">
          <li>
            <a className="nf-link" href={href("/")}>Home</a>
          </li>
          <li>
            <a className="nf-link" href={href('/solar/')}>UBC Solar</a>
          </li>
          <li>
            <a className="nf-link" href={href('/#projects')}>Projects</a>
          </li>
        </ul>
      </PaperSheet>
    </Layout>
  )
}
