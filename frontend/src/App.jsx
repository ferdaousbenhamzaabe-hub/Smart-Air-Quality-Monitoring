
import { useState } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'

import {
  Activity,
  Bell,
  Cpu,
  MapPinned,
  Users,
  Wind,
} from 'lucide-react'

import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import './App.css'

function getPageTitle(pathname) {
  if (pathname === '/dashboard') return 'Dashboard'
  if (pathname === '/zones-ranking') return 'Classement des zones'
  if (pathname === '/nodes') return 'Nœuds'
  if (pathname.startsWith('/nodes/')) return 'Détails du nœud'
  if (pathname === '/alerts') return 'Alertes'
  if (pathname === '/admin/users') return 'Gestion des utilisateurs'
  if (pathname === '/admin/nodes') return 'Gestion des nœuds'
  if (pathname === '/admin/audit') return 'Journal d’audit'

  return 'Dashboard'
}

function MetricCard({ icon: Icon, label, tone }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}>
        <Icon size={22} />
      </div>

      <div className="metric-information">
        <span>{label}</span>
        <strong>—</strong>
        <small>En attente de connexion API</small>
      </div>
    </article>
  )
}

function DashboardPage() {
  return (
    <div className="dashboard-content">
      <section className="welcome-card">
        <div className="welcome-text">
          <div className="welcome-label">
            <Activity size={16} />
            PLATEFORME DE SURVEILLANCE
          </div>

          <h2>
            Bienvenue sur
            <br />
            Smart Air Quality Monitoring
          </h2>

          <p>
            Surveillez la qualité de l'air, consultez les mesures
            et identifiez les zones nécessitant une attention particulière.
          </p>

          <span className="welcome-status">
            Interface en cours de développement
          </span>
        </div>

        <div className="welcome-art" aria-hidden="true">
          <div className="art-ring ring-one" />
          <div className="art-ring ring-two" />
          <div className="art-icon">
            <Wind size={76} strokeWidth={1.2} />
          </div>
          <div className="art-dot dot-one" />
          <div className="art-dot dot-two" />
        </div>
      </section>

      <div className="section-heading">
        <div>
          <h2>Vue d'ensemble</h2>
          <p>Les indicateurs principaux de votre système.</p>
        </div>
      </div>

      <section className="metric-grid">
        <MetricCard
          icon={Activity}
          label="Mesures reçues"
          tone="blue"
        />

        <MetricCard
          icon={MapPinned}
          label="Zones surveillées"
          tone="green"
        />

        <MetricCard
          icon={Bell}
          label="Alertes actives"
          tone="orange"
        />
      </section>

      <section className="dashboard-bottom">
        <article className="content-panel">
          <div className="panel-heading">
            <div>
              <h3>Flux des mesures</h3>
              <p>Suivi des données collectées par les capteurs.</p>
            </div>

            <span className="panel-badge">À connecter</span>
          </div>

          <div className="empty-state">
            <div className="empty-state-icon">
              <Activity size={29} />
            </div>

            <strong>Aucune mesure à afficher</strong>

            <p>
              Les mesures apparaîtront ici après la connexion
              avec le backend.
            </p>
          </div>
        </article>

        <article className="content-panel">
          <div className="panel-heading">
            <div>
              <h3>Prochaines intégrations</h3>
              <p>Fonctionnalités à connecter.</p>
            </div>
          </div>

          <div className="integration-list">
            <div className="integration-item">
              <div className="integration-icon">
                <Users size={19} />
              </div>

              <div>
                <strong>Authentification</strong>
                <span>JWT et rôles ADMIN / USER</span>
              </div>
            </div>

            <div className="integration-item">
              <div className="integration-icon">
                <Activity size={19} />
              </div>

              <div>
                <strong>Mesures des capteurs</strong>
                <span>Données réelles et simulées</span>
              </div>
            </div>

            <div className="integration-item">
              <div className="integration-icon">
                <Cpu size={19} />
              </div>

              <div>
                <strong>Gestion des nœuds</strong>
                <span>État et commandes des équipements</span>
              </div>
            </div>
          </div>
        </article>
      </section>
    </div>
  )
}

function PlaceholderPage({ title, description, icon: Icon }) {
  return (
    <section className="placeholder-panel">
      <div className="placeholder-icon">
        <Icon size={34} />
      </div>

      <h2>{title}</h2>
      <p>{description}</p>

      <span className="panel-badge">Page à développer</span>
    </section>
  )
}

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const pageTitle = getPageTitle(location.pathname)

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="app-main">
        <Navbar
          pageTitle={pageTitle}
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        />

        <main className="main-content">
          <div className="page-heading">
            <div>
              <span className="page-eyebrow">
                SMART AIR QUALITY MONITORING
              </span>
              <h1>{pageTitle}</h1>
            </div>

            <div className="development-status">
              <span />
              Interface en développement
            </div>
          </div>

          <Routes>
            <Route
              path="/"
              element={<Navigate to="/dashboard" replace />}
            />

            <Route
              path="/dashboard"
              element={<DashboardPage />}
            />

            <Route
              path="/zones-ranking"
              element={
                <PlaceholderPage
                  title="Classement des zones"
                  description="Les zones seront classées selon les indicateurs de qualité de l'air."
                  icon={MapPinned}
                />
              }
            />

            <Route
              path="/nodes"
              element={
                <PlaceholderPage
                  title="Nœuds de surveillance"
                  description="Retrouvez ici les équipements et leurs informations."
                  icon={Cpu}
                />
              }
            />

            <Route
              path="/nodes/:id"
              element={
                <PlaceholderPage
                  title="Détails du nœud"
                  description="Les informations détaillées du capteur seront affichées ici."
                  icon={Cpu}
                />
              }
            />

            <Route
              path="/alerts"
              element={
                <PlaceholderPage
                  title="Gestion des alertes"
                  description="Consultez les alertes et leur état de traitement."
                  icon={Bell}
                />
              }
            />

            <Route
              path="/admin/users"
              element={
                <PlaceholderPage
                  title="Gestion des utilisateurs"
                  description="Administration des comptes et des rôles."
                  icon={Users}
                />
              }
            />

            <Route
              path="/admin/nodes"
              element={
                <PlaceholderPage
                  title="Gestion des nœuds"
                  description="Administration des équipements de surveillance."
                  icon={Cpu}
                />
              }
            />

            <Route
              path="/admin/audit"
              element={
                <PlaceholderPage
                  title="Journal d'audit"
                  description="Historique des actions effectuées dans la plateforme."
                  icon={Activity}
                />
              }
            />

            <Route
              path="*"
              element={<Navigate to="/dashboard" replace />}
            />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  )
}

export default App
