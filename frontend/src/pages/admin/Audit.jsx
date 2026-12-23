
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Search,
  RefreshCw,
  LogIn,
  UserPlus,
  ShieldCheck,
  Clock,
  X,
} from 'lucide-react'

import api from '../../services/api'
import './Audit.css'

function Audit() {
  const [logs, setLogs] = useState([])
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const loadLogs = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true)
      else setLoading(true)

      setError('')

      const response = await api.get('/audit', {
        params: { limit: 1000 },
      })

      setLogs(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Impossible de récupérer le journal d'audit."
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadLogs()
  }, [loadLogs])

  const actions = useMemo(() => {
    return [...new Set(logs.map((log) => log.action).filter(Boolean))]
      .sort()
  }, [logs])

  const filteredLogs = useMemo(() => {
    const term = search.trim().toLowerCase()

    return logs.filter((log) => {
      const userId =
        typeof log.userId === 'object'
          ? log.userId?._id
          : log.userId

      const details =
        typeof log.details === 'string'
          ? log.details
          : JSON.stringify(log.details || {})

      const matchesSearch =
        !term ||
        [
          log.action,
          userId,
          log.target,
          log.ip,
          details,
        ].some((value) =>
          String(value || '').toLowerCase().includes(term)
        )

      const matchesAction =
        actionFilter === 'all' || log.action === actionFilter

      return matchesSearch && matchesAction
    })
  }, [logs, search, actionFilter])

  const loginCount = logs.filter(
    (log) => log.action === 'LOGIN'
  ).length

  const registerCount = logs.filter(
    (log) => log.action === 'REGISTER'
  ).length

  function formatDate(value) {
    if (!value) return 'Date inconnue'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return 'Date invalide'

    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  function getUserId(log) {
    if (typeof log.userId === 'object') {
      return log.userId?._id || 'Utilisateur inconnu'
    }

    return log.userId || 'Utilisateur inconnu'
  }

  function getActionLabel(action) {
    const labels = {
      LOGIN: 'Connexion',
      REGISTER: 'Inscription',
    }

    return labels[action] || action || 'Action inconnue'
  }

  function getActionIcon(action) {
    if (action === 'LOGIN') return <LogIn size={16} />
    if (action === 'REGISTER') return <UserPlus size={16} />
    return <Activity size={16} />
  }

  function getDetails(details) {
    if (!details) return '—'

    if (typeof details === 'string') return details

    try {
      return JSON.stringify(details, null, 2)
    } catch {
      return 'Détails indisponibles'
    }
  }

  return (
    <div className="admin-audit-page">
      <header className="admin-audit-header">
        <div>
          <span className="admin-audit-eyebrow">
            ESPACE ADMINISTRATEUR
          </span>
          <h1>Journal d'audit</h1>
          <p>
            Consultez l'historique des actions effectuées sur la plateforme.
          </p>
        </div>

        <button
          className="admin-audit-refresh"
          onClick={() => loadLogs(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'admin-audit-spin' : ''}
          />
          Actualiser
        </button>
      </header>

      {error && (
        <div className="admin-audit-message">
          <span>{error}</span>
          <button onClick={() => setError('')} aria-label="Fermer">
            <X size={17} />
          </button>
        </div>
      )}

      <section className="admin-audit-stats">
        <article className="admin-audit-stat">
          <div className="admin-audit-stat-icon total">
            <Activity size={22} />
          </div>
          <div>
            <span>Total des événements</span>
            <strong>{logs.length}</strong>
          </div>
        </article>

        <article className="admin-audit-stat">
          <div className="admin-audit-stat-icon login">
            <LogIn size={22} />
          </div>
          <div>
            <span>Connexions</span>
            <strong>{loginCount}</strong>
          </div>
        </article>

        <article className="admin-audit-stat">
          <div className="admin-audit-stat-icon register">
            <UserPlus size={22} />
          </div>
          <div>
            <span>Inscriptions</span>
            <strong>{registerCount}</strong>
          </div>
        </article>
      </section>

      <section className="admin-audit-list">
        <div className="admin-audit-list-header">
          <div>
            <h2>Historique des activités</h2>
            <p>
              {filteredLogs.length} événement(s) affiché(s)
            </p>
          </div>

          <div className="admin-audit-filters">
            <div className="admin-audit-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Rechercher une activité..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={actionFilter}
              onChange={(event) => setActionFilter(event.target.value)}
            >
              <option value="all">Toutes les actions</option>
              {actions.map((action) => (
                <option key={action} value={action}>
                  {getActionLabel(action)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="admin-audit-empty">
            <RefreshCw size={25} className="admin-audit-spin" />
            <p>Chargement du journal...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="admin-audit-empty">
            <ShieldCheck size={35} />
            <h3>Aucun événement trouvé</h3>
            <p>
              {logs.length === 0
                ? "Aucune activité n'est enregistrée."
                : 'Essayez de modifier vos filtres.'}
            </p>
          </div>
        ) : (
          <div className="admin-audit-table-wrapper">
            <table className="admin-audit-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Utilisateur (ID)</th>
                  <th>Date et heure</th>
                  <th>Cible</th>
                  <th>Adresse IP</th>
                  <th>Détails</th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log._id}>
                    <td>
                      <span className={`admin-audit-action ${
                        log.action === 'LOGIN'
                          ? 'login'
                          : log.action === 'REGISTER'
                            ? 'register'
                            : 'other'
                      }`}>
                        {getActionIcon(log.action)}
                        {getActionLabel(log.action)}
                      </span>
                    </td>

                    <td className="admin-audit-user">
                      {getUserId(log)}
                    </td>

                    <td>
                      <span className="admin-audit-date">
                        <Clock size={14} />
                        {formatDate(log.timestamp)}
                      </span>
                    </td>

                    <td>{log.target || '—'}</td>

                    <td>{log.ip || '—'}</td>

                    <td>
                      <details className="admin-audit-details">
                        <summary>Consulter</summary>
                        <pre>{getDetails(log.details)}</pre>
                      </details>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default Audit
