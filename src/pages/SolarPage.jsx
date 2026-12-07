import Layout from '../components/Layout.jsx'
import PaperSheet from '../components/PaperSheet.jsx'
import FactStrip from '../components/FactStrip.jsx'
import BoardMap from '../components/BoardMap.jsx'
import { href } from '../lib/href.js'
import { meta, page, boards, context, wires } from '../content/solar.jsx'
import '../styles/writeup.css'

export default function SolarPage() {
  return (
    <Layout current="solar">
      <p className="crumbs">
        <a href={href('/')}>
          <span aria-hidden="true">← </span>Home
        </a>
      </p>
      <PaperSheet className="writeup">
        <header className="wu-head">
          <p className="wu-kicker">{page.kicker}</p>
          <h1>{meta.title}</h1>
          <p className="wu-summary">{page.headline}</p>
          <FactStrip items={page.facts} />
        </header>

        <div className="sol-summary wu-content">
          <section className="wu-section" aria-labelledby="team-h">
            <h2 id="team-h">The team</h2>
            {page.summary.team}
          </section>
          <section className="wu-section sol-work" aria-labelledby="work-h">
            <h2 id="work-h">My work</h2>
            <ul className="wu-list">
              {page.summary.work.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </section>
        </div>
      </PaperSheet>

      <section className="bm" aria-labelledby="boards-h">
        <div className="bm-head">
          <h2 id="boards-h">The boards</h2>
          <p className="bm-lede">
            Click a board to zoom in and see what I did on it. The CAN bus joins them; the faded boards are ones I didn&apos;t
            work on.
          </p>
        </div>
        <BoardMap boards={boards} context={context} wires={wires} />
        <nav className="bm-list" aria-label="Boards as a list">
          <span className="bm-list-label">Or jump to a board:</span>
          <ul>
            {boards.map((b) => (
              <li key={b.id}>
                <a href={`#${b.id}`}>
                  {b.name} <span>{b.role}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <PaperSheet as="section" className="writeup sol-close">
        <div className="wu-content">
          <h2 id="skills-h" className="sol-skills-h">
            Skills I used
          </h2>
          <dl className="sol-skills">
            {page.skills.map((g) => (
              <div key={g.group} className="sol-skill-row">
                <dt>{g.group}</dt>
                <dd>
                  <ul className="wu-tags">
                    {g.items.map((k) => (
                      <li key={k}>{k}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <nav className="next" aria-label="More">
          <a className="next-card" href={href('/#projects')}>
            <span className="next-label">Next</span>
            <span className="next-title">My projects</span>
          </a>
        </nav>
      </PaperSheet>
    </Layout>
  )
}
