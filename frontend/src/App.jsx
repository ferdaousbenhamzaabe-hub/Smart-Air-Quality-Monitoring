import UsersManagement from './pages/admin/UsersManagement'
import Audit from './pages/admin/Audit'
import NodesManagement from './pages/admin/NodesManagement'
import Alerts from './pages/Alerts'
import Nodes from './pages/Nodes'
import NodeDetails from './pages/NodeDetails'
import ZonesRanking from './pages/ZonesRanking'
import { useEffect, useState } from 'react'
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

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import { useAuth } from './contexts/AuthContext'
import api from './services/api'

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

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

function MetricCard({ icon: Icon, label, tone, value, description }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}>
        <Icon size={22} />
      </div>

      <div className="metric-information">
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{description}</small>
      </div>
    </article>
  )
}

function DashboardPage() {
  const [stats, setStats] = useState({
    measurements: 0,
    zones: 0,
    alerts: 0,
  })

  const [measurements, setMeasurements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdate, setLastUpdate] = useState(null)

  useEffect(() => {
    let active = true
    let requestInProgress = false

    const fetchDashboardData = async () => {
      // Évite de lancer une nouvelle requête si la précédente
      // n'a pas encore terminé.
      if (requestInProgress) return

      requestInProgress = true

      try {
        const [
          measurementsResponse,
          zonesResponse,
          alertsResponse,
        ] = await Promise.all([
          api.get('/measurements?limit=2000'),
          api.get('/zones/ranking'),
          api.get('/alerts?acknowledged=false'),
        ])

        if (!active) return

        const measurementData = Array.isArray(measurementsResponse.data)
          ? measurementsResponse.data
          : []

        const zoneData = Array.isArray(zonesResponse.data)
          ? zonesResponse.data
          : []

        const alertData = Array.isArray(alertsResponse.data)
          ? alertsResponse.data
          : []

        setMeasurements(measurementData)

        setStats({
          measurements: measurementData.length,
          zones: zoneData.length,
          alerts: alertData.length,
        })

        setLastUpdate(new Date())
        setError('')
      } catch (err) {
        console.error('Erreur Dashboard :', err)

        if (active) {
          setError(
            err.response?.data?.message ||
            'Impossible de récupérer les données du serveur.'
          )
        }
      } finally {
        requestInProgress = false

        if (active) {
          setLoading(false)
        }
      }
    }

    // Première récupération dès l'ouverture du Dashboard.
    fetchDashboardData()

    // Actualisation automatique toutes les 5 secondes.
    const interval = setInterval(fetchDashboardData, 5000)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  // Fonction pour convertir la date en timestamp numérique.
  const getTimestamp = (item) => {
    const timestamp = new Date(item.timestamp).getTime()

    return Number.isFinite(timestamp) ? timestamp : 0
  }

  // Graphique : les 20 mesures les plus récentes,
  // affichées de la plus ancienne à la plus récente.
  const chartData = [...measurements]
    .sort((a, b) => getTimestamp(a) - getTimestamp(b))
    .slice(-20)
    .map((item) => ({
      time: item.timestamp
        ? new Date(item.timestamp).toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })
        : '--:--',
      pm25: item.pm25 != null && Number.isFinite(Number(item.pm25))
        ? Number(item.pm25)
        : null,
    }))

  // Dernière mesure de chaque capteur.
  // On trie d'abord les mesures de la plus récente à la plus ancienne.
  const latestByDevice = [...measurements]
    .sort((a, b) => getTimestamp(b) - getTimestamp(a))
    .reduce((latest, item) => {
      if (
        item.deviceId &&
        !latest.some(
          (measurement) => measurement.deviceId === item.deviceId
        )
      ) {
        latest.push(item)
      }

      return latest
    }, [])
    .slice(0, 6)

  // Séparation des mesures réelles et simulées.
  const realCount = measurements.filter(
    (item) => item.source === 'real'
  ).length

  const simulatedCount = measurements.filter(
    (item) => item.source === 'simulated'
  ).length

  const formatDate = (date) => {
    if (!date) return 'Non disponible'

    return new Date(date).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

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
            {loading ? 'Connexion aux données...' : 'Surveillance active'}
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
          label="Mesures récupérées"
          tone="blue"
          value={loading ? '...' : stats.measurements}
          description="Résultats chargés (maximum 2 000)"
        />

        <MetricCard
          icon={MapPinned}
          label="Zones surveillées"
          tone="green"
          value={loading ? '...' : stats.zones}
          description="Zones présentes dans le classement"
        />

        <MetricCard
          icon={Bell}
          label="Alertes actives"
          tone="orange"
          value={loading ? '...' : stats.alerts}
          description="Alertes non acquittées"
        />
      </section>

      {error && (
        <p className="dashboard-error">{error}</p>
      )}

      <section className="dashboard-bottom">

        <article className="content-panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Évolution des particules PM2.5</h3>
              <p>Les 20 dernières mesures enregistrées.</p>
            </div>

            <span className="panel-badge">
              PM2.5
            </span>
          </div>

          {chartData.some((item) => item.pm25 !== null) ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf0f5" />

                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 10, fill: '#8995a7' }}
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    tick={{ fontSize: 10, fill: '#8995a7' }}
                    tickLine={false}
                    axisLine={false}
                    width={42}
                  />

                  <Tooltip
                    formatter={(value) => [`${value} µg/m³`, 'PM2.5']}
                    contentStyle={{
                      border: '1px solid #edf0f5',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="pm25"
                    stroke="#2878c7"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: '#2878c7' }}
                    activeDot={{ r: 6 }}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Activity size={29} />
              </div>

              <strong>
                {loading
                  ? 'Chargement des mesures...'
                  : 'Aucune mesure PM2.5 disponible'}
              </strong>

              <p>
                Les données PM2.5 apparaîtront ici lorsqu'elles seront disponibles.
              </p>
            </div>
          )}

          <div className="source-summary">
            <span>
              <i className="source-dot real-dot" />
              Réelles : <strong>{realCount}</strong>
            </span>

            <span>
              <i className="source-dot simulated-dot" />
              Simulées : <strong>{simulatedCount}</strong>
            </span>
          </div>
        </article>

        <article className="content-panel">
          <div className="panel-heading">
            <div>
              <h3>État des intégrations</h3>
              <p>Fonctionnalités de la plateforme.</p>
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
                <span>Suivi des équipements</span>
              </div>
            </div>
          </div>

          <div
            className="last-update"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '7px',
            }}
          >
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                style={{
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  backgroundColor: error ? '#e59b36' : '#22a06b',
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />

              Actualisation automatique : toutes les 5 secondes
            </span>

            <span>
              Dernière actualisation réussie :{' '}
              {lastUpdate
                ? lastUpdate.toLocaleTimeString('fr-FR')
                : 'En attente'}
            </span>
          </div>
        </article>
      </section>

      <section className="content-panel measurements-panel">
        <div className="panel-heading">
          <div>
            <h3>Dernières mesures par capteur</h3>
            <p>Les dernières données reçues pour chaque appareil.</p>
          </div>

          <span className="panel-badge">
            {latestByDevice.length} capteur(s)
          </span>
        </div>

        {latestByDevice.length > 0 ? (
          <div className="table-wrapper">
            <table className="measurements-table">
              <thead>
                <tr>
                  <th>Appareil</th>
                  <th>Zone</th>
                  <th>PM2.5</th>
                  <th>CO₂</th>
                  <th>Température</th>
                  <th>Indice</th>
                  <th>Source</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {latestByDevice.map((item) => (
                  <tr key={item._id || item.deviceId}>
                    <td>{item.deviceId || '—'}</td>
                    <td>{item.zone || '—'}</td>
                    <td>{item.pm25 ?? '—'}</td>
                    <td>{item.co2 ?? '—'}</td>
                    <td>
                      {item.temperature != null
                        ? `${item.temperature} °C`
                        : '—'}
                    </td>
                    <td>
                      <span className={`quality-badge ${item.indexLevel || ''}`}>
                        {item.indexLevel || '—'}
                      </span>
                    </td>
                    <td>
                      <span className={`source-badge ${item.source || ''}`}>
                        {item.source === 'real'
                          ? 'Réelle'
                          : item.source === 'simulated'
                            ? 'Simulée'
                            : '—'}
                      </span>
                    </td>
                    <td>{formatDate(item.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <strong>
              {loading ? 'Chargement...' : 'Aucune mesure disponible'}
            </strong>
            <p>Les dernières mesures apparaîtront ici.</p>
          </div>
        )}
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
  element={<ZonesRanking />}
/>

            <Route
  path="/nodes"
  element={<Nodes />}
/>

            <Route
  path="/nodes/:id"
  element={<NodeDetails />}
/>

<Route
  path="/alerts"
  element={<Alerts />}
/>
            <Route
  path="/admin/users"
  element={
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <UsersManagement />
    </ProtectedRoute>
  }
/>
            <Route
  path="/admin/nodes"
  element={
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <NodesManagement />
    </ProtectedRoute>
  }
/>

           <Route
  path="/admin/audit"
  element={
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <Audit />
    </ProtectedRoute>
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
  const { isAuthenticated } = useAuth()

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated
              ? <Navigate to="/dashboard" replace />
              : <Login />
          }
        />

        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
