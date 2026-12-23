import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowLeft,
  Cpu,
  Droplets,
  Thermometer,
  Wind,
  RefreshCw,
  Wifi,
  WifiOff,
  Lightbulb,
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

import api from '../services/api'
import './NodeDetails.css'

function formatDate(value) {
  if (!value) return 'Non disponible'

  return new Date(value).toLocaleString('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

function getLevelLabel(level) {
  const labels = {
    bon: 'Bon',
    moyen: 'Moyen',
    mauvais: 'Mauvais',
  }

  return labels[level] || 'Non disponible'
}

function NodeDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [node, setNode] = useState(null)
  const [measurements, setMeasurements] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [commandLoading, setCommandLoading] = useState(false)
  const [message, setMessage] = useState('')

  const loadNodeDetails = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true)
      else setLoading(true)

      setError('')

      const nodesResponse = await api.get('/nodes')
      const nodes = Array.isArray(nodesResponse.data)
        ? nodesResponse.data
        : []

      const selectedNode = nodes.find(
        (item) => String(item._id) === String(id)
      )

      if (!selectedNode) {
        setNode(null)
        setError('Nœud introuvable ou accès non autorisé.')
        return
      }

      setNode(selectedNode)

      const measurementsResponse = await api.get('/measurements', {
        params: {
          deviceId: selectedNode.deviceId,
          limit: 200,
        },
      })

      const data = Array.isArray(measurementsResponse.data)
        ? measurementsResponse.data
        : []

      setMeasurements(
        [...data].sort(
          (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
        )
      )
    } catch (err) {
      console.error('Erreur chargement détails du nœud :', err)
      setError(
        err.response?.data?.message ||
        'Impossible de charger les informations du nœud.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [id])

  useEffect(() => {
    loadNodeDetails()

    const interval = setInterval(() => {
      loadNodeDetails(true)
    }, 15000)

    return () => clearInterval(interval)
  }, [loadNodeDetails])

  const latestMeasurement = measurements.length
    ? measurements[measurements.length - 1]
    : null

  const chartData = useMemo(() => {
    return measurements.map((item) => ({
      ...item,
      time: new Date(item.timestamp).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }))
  }, [measurements])

  async function handleLedCommand(ledState) {
    if (!node) return

    try {
      setCommandLoading(true)
      setMessage('')

      const response = await api.post(`/nodes/${node._id}/command`, {
        ledState,
      })

      setNode((previous) => ({
        ...previous,
        ledState: response.data.ledState,
      }))

      setMessage('Commande LED envoyée avec succès.')
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        "Impossible d'envoyer la commande LED."
      )
    } finally {
      setCommandLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="node-loading">
        <RefreshCw size={24} className="node-spin" />
        <p>Chargement des détails du nœud...</p>
      </div>
    )
  }

  if (error && !node) {
    return (
      <div className="node-error">
        <p>{error}</p>
        <button onClick={() => navigate('/nodes')}>
          <ArrowLeft size={17} />
          Retour aux nœuds
        </button>
      </div>
    )
  }

  const statusOnline = node?.status === 'online'
  const ledLabels = {
    GREEN: 'Vert',
    AMBER: 'Orange',
    RED: 'Rouge',
    OFF: 'Éteinte',
  }

  return (
    <div className="node-details-page">
      <button
        className="node-back-button"
        onClick={() => navigate('/nodes')}
      >
        <ArrowLeft size={18} />
        Retour aux nœuds
      </button>

      <div className="node-page-header">
        <div>
          <span className="node-eyebrow">SURVEILLANCE DES CAPTEURS</span>
          <h1>{node.name}</h1>
          <p>
            {node.deviceId} · {node.zone}
          </p>
        </div>

        <button
          className="node-refresh-button"
          onClick={() => loadNodeDetails(true)}
          disabled={refreshing}
        >
          <RefreshCw size={17} className={refreshing ? 'node-spin' : ''} />
          Actualiser
        </button>
      </div>

      {error && <div className="node-inline-error">{error}</div>}

      <section className="node-info-card">
        <div className="node-info-icon">
          <Cpu size={25} />
        </div>

        <div className="node-info-content">
          <h2>Informations du capteur</h2>
          <div className="node-info-grid">
            <div>
              <span>Identifiant</span>
              <strong>{node.deviceId}</strong>
            </div>
            <div>
              <span>Zone</span>
              <strong>{node.zone}</strong>
            </div>
            <div>
              <span>État du capteur</span>
              <strong className={statusOnline ? 'status-online' : 'status-offline'}>
                {statusOnline ? <Wifi size={16} /> : <WifiOff size={16} />}
                {statusOnline ? 'En ligne' : 'Hors ligne'}
              </strong>
            </div>
            <div>
              <span>Dernière activité</span>
              <strong>{formatDate(node.lastSeenAt)}</strong>
            </div>
            <div>
              <span>Source de la dernière mesure</span>
              <strong>
                {latestMeasurement?.source === 'real'
                  ? 'Réelle'
                  : latestMeasurement?.source === 'simulated'
                    ? 'Simulée'
                    : 'Non disponible'}
              </strong>
            </div>
            <div>
              <span>Indice de qualité</span>
              <strong className={`node-level level-${node.lastIndex}`}>
                {getLevelLabel(node.lastIndex)}
              </strong>
            </div>
          </div>
        </div>
      </section>

      <div className="node-section-heading">
        <div>
          <h2>Dernières mesures</h2>
          <p>Données environnementales du capteur</p>
        </div>
        <span className="node-last-date">
          {latestMeasurement
            ? formatDate(latestMeasurement.timestamp)
            : 'Aucune mesure'}
        </span>
      </div>

      <section className="node-metrics-grid">
        <div className="node-metric-card">
          <div className="node-metric-top">
            <span>PM2.5</span>
            <Wind size={21} />
          </div>
          <strong>
            {latestMeasurement?.pm25 ?? '--'}
            <small> µg/m³</small>
          </strong>
          <span>Particules fines</span>
        </div>

        <div className="node-metric-card">
          <div className="node-metric-top">
            <span>CO₂</span>
            <Activity size={21} />
          </div>
          <strong>
            {latestMeasurement?.co2 ?? '--'}
            <small> ppm</small>
          </strong>
          <span>Dioxyde de carbone</span>
        </div>

        <div className="node-metric-card">
          <div className="node-metric-top">
            <span>Température</span>
            <Thermometer size={21} />
          </div>
          <strong>
            {latestMeasurement?.temperature ?? '--'}
            <small> °C</small>
          </strong>
          <span>Température ambiante</span>
        </div>

        <div className="node-metric-card">
          <div className="node-metric-top">
            <span>Humidité</span>
            <Droplets size={21} />
          </div>
          <strong>
            {latestMeasurement?.humidity ?? '--'}
            <small> %</small>
          </strong>
          <span>Humidité relative</span>
        </div>
      </section>

      <section className="node-chart-card">
        <div className="node-chart-header">
          <div>
            <h2>Historique PM2.5</h2>
            <p>Évolution des particules fines mesurées</p>
          </div>
          <span>{measurements.length} mesures</span>
        </div>

        {chartData.length > 0 ? (
          <div className="node-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" minTickGap={25} />
                <YAxis />
                <Tooltip
                  formatter={(value) => [`${value} µg/m³`, 'PM2.5']}
                  labelFormatter={(label) => `Heure : ${label}`}
                />
                <Line
                  type="monotone"
                  dataKey="pm25"
                  stroke="#2678ff"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 5 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="node-no-data">
            Aucune mesure disponible pour ce capteur.
          </div>
        )}
      </section>

      <section className="node-led-card">
        <div className="node-led-heading">
          <div className="node-led-icon">
            <Lightbulb size={23} />
          </div>
          <div>
            <h2>Commande LED</h2>
            <p>
              État actuel :{' '}
              <strong>{ledLabels[node.ledState] || node.ledState || 'Inconnu'}</strong>
            </p>
          </div>
        </div>

        <div className="node-led-buttons">
          <button
            className="led-button led-green"
            disabled={commandLoading}
            onClick={() => handleLedCommand('GREEN')}
          >
            Vert
          </button>
          <button
            className="led-button led-amber"
            disabled={commandLoading}
            onClick={() => handleLedCommand('AMBER')}
          >
            Orange
          </button>
          <button
            className="led-button led-red"
            disabled={commandLoading}
            onClick={() => handleLedCommand('RED')}
          >
            Rouge
          </button>
          <button
            className="led-button led-off"
            disabled={commandLoading}
            onClick={() => handleLedCommand('OFF')}
          >
            Éteindre
          </button>
        </div>

        {message && (
          <p className="node-command-message">{message}</p>
        )}
      </section>
    </div>
  )
}

export default NodeDetails