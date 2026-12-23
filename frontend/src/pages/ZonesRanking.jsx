import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Thermometer,
  Wind,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import api from '../services/api'
import './ZonesRanking.css'

function getLevel(zone) {
  if (zone.avgPm25 > 35 || zone.avgCo2 > 1200) return 'mauvais'
  if (zone.avgPm25 > 15 || zone.avgCo2 > 800) return 'moyen'
  return 'bon'
}

function ZonesRanking() {
  const [zones, setZones] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdate, setLastUpdate] = useState(null)

  const fetchZones = useCallback(async () => {
    try {
      const response = await api.get('/zones/ranking')

      if (!Array.isArray(response.data)) {
        throw new Error('Format des données invalide.')
      }

      setZones(response.data)
      setLastUpdate(new Date())
      setError('')
    } catch (err) {
      console.error('Erreur classement des zones :', err)
      setError(
        err.response?.data?.message ||
        'Impossible de récupérer le classement des zones.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchZones()
    const interval = setInterval(fetchZones, 5000)

    return () => clearInterval(interval)
  }, [fetchZones])

  const goodZones = zones.filter(zone => getLevel(zone) === 'bon').length
  const moderateZones = zones.filter(zone => getLevel(zone) === 'moyen').length
  const badZones = zones.filter(zone => getLevel(zone) === 'mauvais').length

  const chartData = zones.map(zone => ({
    zone: zone.zone || 'Sans nom',
    PM25: zone.avgPm25,
    CO2: zone.avgCo2,
  }))

  if (loading) {
    return (
      <div className="zones-loading">
        <RefreshCw className="spin" size={25} />
        <p>Chargement du classement des zones...</p>
      </div>
    )
  }

  return (
    <div className="zones-page">
      <div className="zones-header">
        <div>
          <h1>Vue d'ensemble</h1>
          <p>Analyse et comparaison de la qualité de l'air par zone.</p>
        </div>

        <button className="zones-refresh" onClick={fetchZones}>
          <RefreshCw size={17} />
          Actualiser
        </button>
      </div>

      {error && (
        <div className="zones-error">
          <AlertTriangle size={19} />
          {error}
        </div>
      )}

      <div className="zones-stats">
        <div className="zone-stat-card">
          <div className="zone-stat-icon good">
            <CheckCircle2 size={23} />
          </div>
          <div>
            <p>Zones saines</p>
            <h2>{goodZones}</h2>
          </div>
        </div>

        <div className="zone-stat-card">
          <div className="zone-stat-icon moderate">
            <Activity size={23} />
          </div>
          <div>
            <p>Zones moyennes</p>
            <h2>{moderateZones}</h2>
          </div>
        </div>

        <div className="zone-stat-card">
          <div className="zone-stat-icon bad">
            <AlertTriangle size={23} />
          </div>
          <div>
            <p>Zones polluées</p>
            <h2>{badZones}</h2>
          </div>
        </div>

        <div className="zone-stat-card">
          <div className="zone-stat-icon total">
            <Wind size={23} />
          </div>
          <div>
            <p>Total des zones</p>
            <h2>{zones.length}</h2>
          </div>
        </div>
      </div>

      <section className="zones-panel">
        <div className="zones-panel-header">
          <div>
            <h2>Comparaison de la pollution</h2>
            <p>Valeurs moyennes mesurées dans chaque zone.</p>
          </div>
        </div>

        {zones.length === 0 ? (
          <div className="zones-empty">Aucune donnée disponible.</div>
        ) : (
          <div className="zones-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 15, right: 20, left: 5, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="zone" />
<YAxis yAxisId="pm25" orientation="left" />
<YAxis yAxisId="co2" orientation="right" />

<Tooltip />
<Legend />

<Bar
  yAxisId="pm25"
  dataKey="PM25"
  name="PM2.5 (µg/m³)"
  fill="#3978e8"
  radius={[5, 5, 0, 0]}
/>

<Bar
  yAxisId="co2"
  dataKey="CO2"
  name="CO₂ (ppm)"
  fill="#16a085"
  radius={[5, 5, 0, 0]}
/>              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="zones-panel">
        <div className="zones-panel-header">
          <div>
            <h2>Classement détaillé</h2>
            <p>De la zone la plus saine à la plus polluée, selon la moyenne PM2.5.</p>
          </div>
          <span className="zones-count">{zones.length} zone(s)</span>
        </div>

        {zones.length === 0 ? (
          <div className="zones-empty">Aucune zone à afficher pour le moment.</div>
        ) : (
          <div className="zones-table-wrapper">
            <table className="zones-table">
              <thead>
                <tr>
                  <th>Rang</th>
                  <th>Zone</th>
                  <th>PM2.5 moyen</th>
                  <th>CO₂ moyen</th>
                  <th>Température</th>
                  <th>Humidité</th>
                  <th>État</th>
                  <th>Mesures</th>
                </tr>
              </thead>

              <tbody>
                {zones.map((zone, index) => {
                  const level = getLevel(zone)

                  return (
                    <tr key={`${zone.zone}-${index}`}>
                      <td>
                        <span className="zone-rank">#{zone.rank}</span>
                      </td>
                      <td className="zone-name">{zone.zone || 'Sans nom'}</td>
                      <td>{zone.avgPm25} µg/m³</td>
                      <td>{zone.avgCo2} ppm</td>
                      <td>
                        {zone.avgTemperature != null
                          ? `${zone.avgTemperature} °C`
                          : '—'}
                      </td>
                      <td>
                        {zone.avgHumidity != null
                          ? `${zone.avgHumidity} %`
                          : '—'}
                      </td>
                      <td>
                        <span className={`zone-status ${level}`}>
                          {level === 'bon'
                            ? 'Bon'
                            : level === 'moyen'
                              ? 'Moyen'
                              : 'Mauvais'}
                        </span>
                      </td>
                      <td>{zone.sampleCount}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="zones-recommendations">
        <h2>Recommandations</h2>

        {zones.length === 0 ? (
          <p>Aucune recommandation disponible.</p>
        ) : (
          zones.map((zone, index) => (
            <div className="zone-recommendation" key={`${zone.zone}-${index}`}>
              <div className={`zone-recommendation-icon ${getLevel(zone)}`}>
                {getLevel(zone) === 'bon'
                  ? <CheckCircle2 size={20} />
                  : <AlertTriangle size={20} />}
              </div>
              <div>
                <strong>{zone.zone || 'Zone sans nom'}</strong>
                <p>{zone.recommendation}</p>
              </div>
            </div>
          ))
        )}
      </section>

      <div className="zones-footer">
        <span>
          <Thermometer size={15} />
          Actualisation automatique toutes les 5 secondes
        </span>
        <span>
          Dernière actualisation :{' '}
          {lastUpdate ? lastUpdate.toLocaleTimeString('fr-FR') : '—'}
        </span>
      </div>
    </div>
  )
}

export default ZonesRanking