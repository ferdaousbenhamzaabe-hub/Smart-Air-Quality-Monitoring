import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Fan,
  RefreshCw,
  WifiOff,
  Wind,
} from 'lucide-react'

import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import './Alerts.css'

const typeLabels = {
  OFFLINE: 'Capteur hors ligne',
  AIR_QUALITY: 'Qualité de l’air',
  VENTILATION_NEEDED: 'Ventilation nécessaire',
}

const severityLabels = {
  bon: 'Bon',
  moyen: 'Moyen',
  mauvais: 'Mauvais',
}

const typeIcons = {
  OFFLINE: WifiOff,
  AIR_QUALITY: Wind,
  VENTILATION_NEEDED: Fan,
}

function formatDate(value) {
  if (!value) return 'Date inconnue'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Date inconnue'

  return date.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function Alerts() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  const [alerts, setAlerts] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [acknowledgingId, setAcknowledgingId] = useState(null)

  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const params = { limit: 200 }

      if (filter !== 'all') {
        params.acknowledged = filter === 'acknowledged' ? 'true' : 'false'
      }

      const response = await api.get('/alerts', { params })

      setAlerts(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      console.error('Erreur lors du chargement des alertes :', err)
      setError(
        err.response?.data?.message ||
        'Impossible de charger les alertes. Vérifiez la connexion au serveur.'
      )
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    fetchAlerts()
  }, [fetchAlerts])

  const handleAcknowledge = async (alertId) => {
    try {
      setAcknowledgingId(alertId)
      setError('')

      await api.put(`/alerts/${alertId}/ack`)

      setAlerts((previousAlerts) =>
        previousAlerts.map((alert) =>
          alert._id === alertId
            ? { ...alert, acknowledged: true }
            : alert
        )
      )
    } catch (err) {
      console.error('Erreur lors de l’acquittement :', err)
      setError(
        err.response?.data?.message ||
        'Impossible d’acquitter cette alerte.'
      )
    } finally {
      setAcknowledgingId(null)
    }
  }

  const activeCount = alerts.filter((alert) => !alert.acknowledged).length
  const acknowledgedCount = alerts.filter(
    (alert) => alert.acknowledged
  ).length

  return (
    <div className="alerts-page">
      <div className="alerts-header">
        <div>
          <h1>Gestion des alertes</h1>
          <p>Surveillez les événements détectés par vos capteurs.</p>
        </div>

        <button
          className="alerts-refresh"
          onClick={fetchAlerts}
          disabled={loading}
        >
          <RefreshCw size={17} className={loading ? 'refresh-spinning' : ''} />
          Actualiser
        </button>
      </div>

      <div className="alerts-stats">
        <div className="alert-stat-card">
          <div className="alert-stat-icon total">
            <AlertTriangle size={21} />
          </div>
          <div>
            <span>Total affiché</span>
            <strong>{alerts.length}</strong>
          </div>
        </div>

        <div className="alert-stat-card">
          <div className="alert-stat-icon active">
            <Clock3 size={21} />
          </div>
          <div>
            <span>Non acquittées</span>
            <strong>{activeCount}</strong>
          </div>
        </div>

        <div className="alert-stat-card">
          <div className="alert-stat-icon acknowledged">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Acquittées</span>
            <strong>{acknowledgedCount}</strong>
          </div>
        </div>
      </div>

      <div className="alerts-toolbar">
        <div>
          <h2>Liste des alertes</h2>
          <p>Les alertes les plus récentes apparaissent en premier.</p>
        </div>

        <div className="alerts-filters">
          <button
            className={filter === 'all' ? 'selected' : ''}
            onClick={() => setFilter('all')}
          >
            Toutes
          </button>

          <button
            className={filter === 'active' ? 'selected' : ''}
            onClick={() => setFilter('active')}
          >
            Non acquittées
          </button>

          <button
            className={filter === 'acknowledged' ? 'selected' : ''}
            onClick={() => setFilter('acknowledged')}
          >
            Acquittées
          </button>
        </div>
      </div>

      {error && (
        <div className="alerts-error">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="alerts-empty">
          <RefreshCw size={25} className="refresh-spinning" />
          <p>Chargement des alertes...</p>
        </div>
      ) : alerts.length === 0 ? (
        <div className="alerts-empty">
          <CheckCircle2 size={35} />
          <h3>Aucune alerte trouvée</h3>
          <p>Aucune alerte ne correspond à ce filtre.</p>
        </div>
      ) : (
        <div className="alerts-list">
          {alerts.map((alert) => {
            const Icon = typeIcons[alert.type] || AlertTriangle

            return (
              <article className="alert-card" key={alert._id}>
                <div className={`alert-type-icon ${alert.severity || 'moyen'}`}>
                  <Icon size={22} />
                </div>

                <div className="alert-card-content">
                  <div className="alert-card-top">
                    <h3>
                      {typeLabels[alert.type] || alert.type}
                    </h3>

                    <span className={`severity-badge ${alert.severity || 'moyen'}`}>
                      {severityLabels[alert.severity] || alert.severity}
                    </span>
                  </div>

                  <p className="alert-message">{alert.message}</p>

                  <div className="alert-metadata">
                    <span>
                      <strong>Capteur :</strong> {alert.deviceId}
                    </span>
                    <span>
                      <strong>Zone :</strong> {alert.zone}
                    </span>
                    <span>{formatDate(alert.timestamp)}</span>
                  </div>
                </div>

                <div className="alert-card-action">
                  {alert.acknowledged ? (
                    <span className="acknowledged-label">
                      <CheckCircle2 size={16} />
                      Acquittée
                    </span>
                  ) : isAdmin ? (
                    <button
                      className="acknowledge-button"
                      onClick={() => handleAcknowledge(alert._id)}
                      disabled={acknowledgingId === alert._id}
                    >
                      {acknowledgingId === alert._id
                        ? 'Traitement...'
                        : 'Acquitter'}
                    </button>
                  ) : (
                    <span className="pending-label">
                      <Clock3 size={16} />
                      En attente
                    </span>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Alerts