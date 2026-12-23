
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Cpu,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Wifi,
  WifiOff,
  MapPin,
  Save,
} from 'lucide-react'

import api from '../../services/api'
import './NodesManagement.css'

const emptyForm = {
  deviceId: '',
  name: '',
  zone: '',
  owner: '',
  pm25GoodMax: 15,
  pm25ModerateMax: 35,
  co2GoodMax: 800,
  co2ModerateMax: 1200,
}

function NodesManagement() {
  const [nodes, setNodes] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingNode, setEditingNode] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const loadNodes = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true)
      else setLoading(true)

      setError('')

      const response = await api.get('/nodes')
      setNodes(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de récupérer les nœuds.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadNodes()
  }, [loadNodes])

  const filteredNodes = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return nodes

    return nodes.filter((node) =>
      [node.name, node.deviceId, node.zone, node.status]
        .some((value) => String(value || '').toLowerCase().includes(term))
    )
  }, [nodes, search])

  const onlineCount = nodes.filter(
    (node) => node.status === 'online'
  ).length

  function openCreateForm() {
    setEditingNode(null)
    setForm({ ...emptyForm })
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  function openEditForm(node) {
    setEditingNode(node)
    setForm({
      deviceId: node.deviceId || '',
      name: node.name || '',
      zone: node.zone || '',
      owner: node.owner?._id || node.owner || '',
      pm25GoodMax: node.thresholds?.pm25GoodMax ?? 15,
      pm25ModerateMax: node.thresholds?.pm25ModerateMax ?? 35,
      co2GoodMax: node.thresholds?.co2GoodMax ?? 800,
      co2ModerateMax: node.thresholds?.co2ModerateMax ?? 1200,
    })
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingNode(null)
    setForm({ ...emptyForm })
  }

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (
      Number(form.pm25GoodMax) >= Number(form.pm25ModerateMax) ||
      Number(form.co2GoodMax) >= Number(form.co2ModerateMax)
    ) {
      setError('Le seuil Bon doit être inférieur au seuil Modéré.')
      return
    }

    const payload = {
      name: form.name.trim(),
      zone: form.zone.trim(),
      thresholds: {
        pm25GoodMax: Number(form.pm25GoodMax),
        pm25ModerateMax: Number(form.pm25ModerateMax),
        co2GoodMax: Number(form.co2GoodMax),
        co2ModerateMax: Number(form.co2ModerateMax),
      },
      owner: form.owner.trim() || null,
    }

    if (!editingNode) {
      payload.deviceId = form.deviceId.trim()
    }

    try {
      setSaving(true)

      if (editingNode) {
        await api.put(`/nodes/${editingNode._id}`, payload)
        setSuccess('Le nœud a été modifié avec succès.')
      } else {
        await api.post('/nodes', payload)
        setSuccess('Le nœud a été ajouté avec succès.')
      }

      closeForm()
      await loadNodes(true)
      setSuccess(
        editingNode
          ? 'Le nœud a été modifié avec succès.'
          : 'Le nœud a été ajouté avec succès.'
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Une erreur est survenue pendant l’enregistrement.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(node) {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer le capteur "${node.name}" ?`
    )

    if (!confirmed) return

    setDeletingId(node._id)
    setError('')
    setSuccess('')

    try {
      await api.delete(`/nodes/${node._id}`)
      setNodes((previous) =>
        previous.filter((item) => item._id !== node._id)
      )
      setSuccess('Le nœud a été supprimé avec succès.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de supprimer ce nœud.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="admin-nodes-page">
      <div className="admin-nodes-header">
        <div>
          <span className="admin-nodes-eyebrow">
            ESPACE ADMINISTRATEUR
          </span>
          <h1>Gestion des nœuds</h1>
          <p>
            Ajoutez, modifiez et gérez les capteurs du système.
          </p>
        </div>

        <div className="admin-nodes-actions">
          <button
            className="admin-nodes-refresh"
            onClick={() => loadNodes(true)}
            disabled={refreshing}
          >
            <RefreshCw size={16} />
            Actualiser
          </button>

          <button
            className="admin-nodes-add"
            onClick={openCreateForm}
          >
            <Plus size={18} />
            Ajouter un nœud
          </button>
        </div>
      </div>

      {error && (
        <div className="admin-nodes-message error">
          {error}
          <button onClick={() => setError('')}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="admin-nodes-message success">
          {success}
          <button onClick={() => setSuccess('')}>
            <X size={16} />
          </button>
        </div>
      )}

      <section className="admin-nodes-stats">
        <article className="admin-nodes-stat">
          <div className="admin-nodes-stat-icon total">
            <Cpu size={22} />
          </div>
          <div>
            <span>Total des nœuds</span>
            <strong>{nodes.length}</strong>
          </div>
        </article>

        <article className="admin-nodes-stat">
          <div className="admin-nodes-stat-icon online">
            <Wifi size={22} />
          </div>
          <div>
            <span>En ligne</span>
            <strong>{onlineCount}</strong>
          </div>
        </article>

        <article className="admin-nodes-stat">
          <div className="admin-nodes-stat-icon offline">
            <WifiOff size={22} />
          </div>
          <div>
            <span>Hors ligne</span>
            <strong>{nodes.length - onlineCount}</strong>
          </div>
        </article>
      </section>

      <section className="admin-nodes-list">
        <div className="admin-nodes-list-header">
          <div>
            <h2>Liste des capteurs</h2>
            <p>{filteredNodes.length} nœud(s) trouvé(s)</p>
          </div>

          <div className="admin-nodes-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Rechercher par nom, ID ou zone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="admin-nodes-empty">
            <RefreshCw className="admin-nodes-spin" size={25} />
            <p>Chargement des nœuds...</p>
          </div>
        ) : filteredNodes.length === 0 ? (
          <div className="admin-nodes-empty">
            <Cpu size={35} />
            <h3>Aucun nœud trouvé</h3>
            <p>
              {nodes.length === 0
                ? 'Aucun capteur n’est enregistré dans le système.'
                : 'Essayez avec un autre terme de recherche.'}
            </p>
          </div>
        ) : (
          <div className="admin-nodes-table-wrapper">
            <table className="admin-nodes-table">
              <thead>
                <tr>
                  <th>Capteur</th>
                  <th>Identifiant</th>
                  <th>Zone</th>
                  <th>Connexion</th>
                  <th>Qualité de l’air</th>
                  <th>LED</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredNodes.map((node) => (
                  <tr key={node._id}>
                    <td>
                      <div className="admin-node-name">
                        <span className="admin-node-icon">
                          <Cpu size={18} />
                        </span>
                        <strong>{node.name}</strong>
                      </div>
                    </td>

                    <td>{node.deviceId}</td>

                    <td>
                      <span className="admin-node-zone">
                        <MapPin size={14} />
                        {node.zone}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-node-status ${
                          node.status === 'online' ? 'online' : 'offline'
                        }`}
                      >
                        {node.status === 'online'
                          ? 'En ligne'
                          : 'Hors ligne'}
                      </span>
                    </td>

                    <td>
                      <span className={`admin-node-level ${node.lastIndex}`}>
                        {node.lastIndex || 'Non disponible'}
                      </span>
                    </td>

                    <td>{node.ledState || 'OFF'}</td>

                    <td>
                      <div className="admin-node-row-actions">
                        <button
                          className="admin-node-edit"
                          title="Modifier"
                          onClick={() => openEditForm(node)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="admin-node-delete"
                          title="Supprimer"
                          onClick={() => handleDelete(node)}
                          disabled={deletingId === node._id}
                        >
                          {deletingId === node._id
                            ? <RefreshCw size={16} className="admin-nodes-spin" />
                            : <Trash2 size={16} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div className="admin-node-modal-overlay">
          <div className="admin-node-modal">
            <div className="admin-node-modal-header">
              <div>
                <span>ADMINISTRATION</span>
                <h2>
                  {editingNode ? 'Modifier le nœud' : 'Ajouter un nœud'}
                </h2>
              </div>

              <button
                className="admin-node-modal-close"
                onClick={closeForm}
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-node-form-grid">
                <label>
                  Identifiant du capteur
                  <input
                    name="deviceId"
                    value={form.deviceId}
                    onChange={handleChange}
                    placeholder="Ex : ESP32-001"
                    required
                    disabled={Boolean(editingNode)}
                  />
                </label>

                <label>
                  Nom du capteur
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Ex : Capteur salle 1"
                    required
                  />
                </label>

                <label>
                  Zone
                  <input
                    name="zone"
                    value={form.zone}
                    onChange={handleChange}
                    placeholder="Ex : Laboratoire"
                    required
                  />
                </label>

                <label>
                  ID du propriétaire (facultatif)
                  <input
                    name="owner"
                    value={form.owner}
                    onChange={handleChange}
                    placeholder="ID MongoDB de l'utilisateur"
                  />
                </label>
              </div>

              <div className="admin-node-thresholds">
                <h3>Seuils de qualité de l’air</h3>

                <div className="admin-node-form-grid">
                  <label>
                    PM2.5 — seuil Bon
                    <input
                      type="number"
                      min="0"
                      name="pm25GoodMax"
                      value={form.pm25GoodMax}
                      onChange={handleChange}
                      required
                    />
                  </label>

                  <label>
                    PM2.5 — seuil Modéré
                    <input
                      type="number"
                      min="0"
                      name="pm25ModerateMax"
                      value={form.pm25ModerateMax}
                      onChange={handleChange}
                      required
                    />
                  </label>

                  <label>
                    CO₂ — seuil Bon
                    <input
                      type="number"
                      min="0"
                      name="co2GoodMax"
                      value={form.co2GoodMax}
                      onChange={handleChange}
                      required
                    />
                  </label>

                  <label>
                    CO₂ — seuil Modéré
                    <input
                      type="number"
                      min="0"
                      name="co2ModerateMax"
                      value={form.co2ModerateMax}
                      onChange={handleChange}
                      required
                    />
                  </label>
                </div>
              </div>

              <div className="admin-node-form-actions">
                <button
                  type="button"
                  className="admin-node-cancel"
                  onClick={closeForm}
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="admin-node-save"
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default NodesManagement
