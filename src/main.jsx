import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import './styles/base.css'

// Each page loads only its own code, so the home page doesn't download the Solar board map.
const pages = {
  home: lazy(() => import('./pages/Home.jsx')),
  solar: lazy(() => import('./pages/SolarPage.jsx')),
  project: lazy(() => import('./pages/ProjectPage.jsx')),
  notfound: lazy(() => import('./pages/NotFound.jsx')),
}

const { page = 'home', slug } = document.body.dataset
const Page = pages[page] ?? pages.home

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Suspense fallback={null}>
      <Page slug={slug} />
    </Suspense>
  </React.StrictMode>,
)
