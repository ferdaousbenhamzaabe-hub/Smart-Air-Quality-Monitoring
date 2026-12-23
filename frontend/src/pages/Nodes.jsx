import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Cpu,
  Search,
  RefreshCw,
  Wifi,
  WifiOff,
  MapPin,
  ArrowRight,
  Wind,
} from 'lucide-react'

import api from '../services/api'
import './Nodes.css'

function Nodes() {
  const [nodes, setNodes] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const loadNodes = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true)
      else setLoading(true)

      setError('')

      const response = await api.get('/nodes')
      setNodes(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      console.error('Erreur chargement des nœuds :', err)
      setError(
        err.response?.data?.message ||
        'Impossible de récupérer les capteurs.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadNodes()

    const interval = setInterval(() => {
      loadNodes(true)
    }, 15000)

    return () => clearInterval(interval)
  }, [loadNodes])

  const filteredNodes = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return nodes

    return nodes.filter((node) =>
      [
        node.name,
        node.deviceId,
        node.zone,
        node.status,
      ].some((value) => String(value || '').toLowerCase().includes(term))
    )
  }, [nodes, search])

  const onlineCount = nodes.filter(
    (node) => node.status === 'online'
  ).length

  const offlineCount = nodes.length - onlineCount

  function getLevelLabel(level) {
    const labels = {
      bon: 'Bon',
      moyen: 'Moyen',
      mauvais: 'Mauvais',
    }

    return labels[level] || 'Non disponible'
  }

  function getLedLabel(state) {
    const labels = {
      GREEN: 'Verte',
      AMBER: 'Orange',
      RED: 'Rouge',
      OFF: 'Éteinte',
    }

    return labels[state] || 'Non disponible'
  }

  if (loading) {
    return (
      <div className="nodes-loading">
        <RefreshCw className="nodes-spin" size={25} />
        <p>Chargement des capteurs...</p>
      </div>
    )
  }

  return (
    <div className="nodes-page">
      <div className="nodes-page-header">
        <div>
          <span className="nodes-eyebrow">
            SURVEILLANCE INTELLIGENTE DE LA QUALITÉ DE L'AIR
          </span>
          <h1>Nœuds de surveillance</h1>
          <p>
            Consultez les capteurs, leur état et leurs informations.
          </p>
        </div>

        <button
          className="nodes-refresh-button"
          onClick={() => loadNodes(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? 'nodes-spin' : ''}
          />
          Actualiser
        </button>
      </div>

      {error && (
        <div className="nodes-error">
          {error}
          <button onClick={() => loadNodes()}>Réessayer</button>
        </div>
      )}

      <section className="nodes-summary">
        <div className="nodes-summary-card">
          <div className="nodes-summary-icon total">
            <Cpu size={22} />
          </div>
          <div>
            <span>Total des capteurs</span>
            <strong>{nodes.length}</strong>
          </div>
        </div>

        <div className="nodes-summary-card">
          <div className="nodes-summary-icon online">
            <Wifi size={22} />
          </div>
          <div>
            <span>En ligne</span>
            <strong>{onlineCount}</strong>
          </div>
        </div>

        <div className="nodes-summary-card">
          <div className="nodes-summary-icon offline">
            <WifiOff size={22} />
          </div>
          <div>
            <span>Hors ligne</span>
            <strong>{offlineCount}</strong>
          </div>
        </div>
      </section>

      <div className="nodes-list-header">
        <div>
          <h2>Mes capteurs</h2>
          <p>{filteredNodes.length} capteur(s) affiché(s)</p>
        </div>

        <div className="nodes-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Rechercher un capteur..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      {filteredNodes.length === 0 ? (
        <div className="nodes-empty">
          <div className="nodes-empty-icon">
            <Cpu size={34} />
          </div>

          <h3>
            {nodes.length === 0
              ? 'Aucun capteur disponible'
              : 'Aucun résultat'}
          </h3>

          <p>
            {nodes.length === 0
              ? "Aucun nœud n'est associé à votre compte pour le moment."
              : 'Essayez avec un autre nom, identifiant ou zone.'}
          </p>
        </div>
      ) : (
        <div className="nodes-grid">
          {filteredNodes.map((node) => {
            const isOnline = node.status === 'online'

            return (
              <article className="nodes-card" key={node._id}>
                <div className="nodes-card-top">
                  <div className="nodes-card-icon">
                    <Cpu size={24} />
                  </div>

                  <span
                    className={`nodes-status ${
                      isOnline ? 'is-online' : 'is-offline'
                    }`}
                  >
                    {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
                    {isOnline ? 'En ligne' : 'Hors ligne'}
                  </span>
                </div>

                <h3>{node.name}</h3>
                <p className="nodes-device-id">{node.deviceId}</p>

                <div className="nodes-card-info">
                  <div>
                    <MapPin size={16} />
                    <span>Zone</span>
                    <strong>{node.zone}</strong>
                  </div>

                  <div>
                    <Wind size={16} />
                    <span>Qualité de l'air</span>
                    <strong className={`nodes-level level-${node.lastIndex}`}>
                      {getLevelLabel(node.lastIndex)}
                    </strong>
                  </div>
                </div>

                <div className="nodes-led-info">
                  <span>État LED</span>
                  <strong>{getLedLabel(node.ledState)}</strong>
                </div>

                <Link
                  className="nodes-details-button"
                  to={`/nodes/${node._id}`}
                >
                  Voir les détails
                  <ArrowRight size={17} />
                </Link>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Nodes