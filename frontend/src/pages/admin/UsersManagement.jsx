
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Users,
  ShieldCheck,
  UserRound,
  Search,
  RefreshCw,
  X,
  Mail,
  CalendarDays,
  Shield,
} from 'lucide-react'

import api from '../../services/api'
import './UsersManagement.css'

function UsersManagement() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadUsers = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true)
      else setLoading(true)

      setError('')

      const response = await api.get('/users')
      setUsers(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de récupérer les utilisateurs.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase()

    return users.filter((user) => {
      const matchesSearch =
        !term ||
        [user.name, user.email]
          .some((value) => String(value || '').toLowerCase().includes(term))

      const matchesRole =
        roleFilter === 'ALL' || user.role === roleFilter

      return matchesSearch && matchesRole
    })
  }, [users, search, roleFilter])

  const adminCount = users.filter((user) => user.role === 'ADMIN').length
  const userCount = users.filter((user) => user.role === 'USER').length

  async function handleRoleChange(user, newRole) {
    if (user.role === newRole) return

    const confirmed = window.confirm(
      `Voulez-vous vraiment attribuer le rôle ${newRole} à ${user.name} ?`
    )

    if (!confirmed) return

    setUpdatingId(user._id)
    setError('')
    setSuccess('')

    try {
      const response = await api.patch(`/users/${user._id}/role`, {
        role: newRole,
      })

      const updatedUser = response.data.user

      setUsers((previous) =>
        previous.map((item) =>
          item._id === user._id
            ? { ...item, ...updatedUser }
            : item
        )
      )

      setSuccess(response.data.message || 'Rôle modifié avec succès.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Impossible de modifier le rôle.'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  function formatDate(date) {
    if (!date) return 'Non disponible'

    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    <div className="admin-users-page">
      <div className="admin-users-header">
        <div>
          <span className="admin-users-eyebrow">
            ESPACE ADMINISTRATEUR
          </span>
          <h1>Gestion des utilisateurs</h1>
          <p>
            Consultez les comptes et gérez les autorisations d'accès.
          </p>
        </div>

        <button
          className="admin-users-refresh"
          onClick={() => loadUsers(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'admin-users-spin' : ''}
          />
          Actualiser
        </button>
      </div>

      {error && (
        <div className="admin-users-message error">
          <span>{error}</span>
          <button onClick={() => setError('')} aria-label="Fermer">
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="admin-users-message success">
          <span>{success}</span>
          <button onClick={() => setSuccess('')} aria-label="Fermer">
            <X size={17} />
          </button>
        </div>
      )}

      <section className="admin-users-stats">
        <article className="admin-users-stat">
          <div className="admin-users-stat-icon total">
            <Users size={22} />
          </div>
          <div>
            <span>Total des comptes</span>
            <strong>{users.length}</strong>
          </div>
        </article>

        <article className="admin-users-stat">
          <div className="admin-users-stat-icon admins">
            <ShieldCheck size={22} />
          </div>
          <div>
            <span>Administrateurs</span>
            <strong>{adminCount}</strong>
          </div>
        </article>

        <article className="admin-users-stat">
          <div className="admin-users-stat-icon members">
            <UserRound size={22} />
          </div>
          <div>
            <span>Utilisateurs</span>
            <strong>{userCount}</strong>
          </div>
        </article>
      </section>

      <section className="admin-users-list">
        <div className="admin-users-list-header">
          <div>
            <h2>Liste des comptes</h2>
            <p>{filteredUsers.length} résultat(s)</p>
          </div>

          <div className="admin-users-filters">
            <div className="admin-users-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Rechercher par nom ou email..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              aria-label="Filtrer par rôle"
            >
              <option value="ALL">Tous les rôles</option>
              <option value="ADMIN">Administrateurs</option>
              <option value="USER">Utilisateurs</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="admin-users-empty">
            <RefreshCw size={25} className="admin-users-spin" />
            <p>Chargement des utilisateurs...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="admin-users-empty">
            <Users size={35} />
            <h3>Aucun utilisateur trouvé</h3>
            <p>
              {users.length === 0
                ? 'Aucun compte enregistré dans le système.'
                : 'Essayez un autre nom, email ou filtre.'}
            </p>
          </div>
        ) : (
          <div className="admin-users-table-wrapper">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>Email</th>
                  <th>Date de création</th>
                  <th>Rôle actuel</th>
                  <th>Modifier le rôle</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="admin-user-identity">
                        <div className="admin-user-avatar">
                          {(user.name || user.email || '?')
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <strong>{user.name || 'Sans nom'}</strong>
                      </div>
                    </td>

                    <td>
                      <span className="admin-user-email">
                        <Mail size={15} />
                        {user.email}
                      </span>
                    </td>

                    <td>
                      <span className="admin-user-date">
                        <CalendarDays size={15} />
                        {formatDate(user.createdAt)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-user-role ${
                          user.role === 'ADMIN' ? 'admin' : 'user'
                        }`}
                      >
                        {user.role === 'ADMIN'
                          ? <ShieldCheck size={15} />
                          : <UserRound size={15} />}
                        {user.role}
                      </span>
                    </td>

                    <td>
                      <div className="admin-user-role-control">
                        <Shield size={15} />
                        <select
                          value={user.role}
                          disabled={updatingId === user._id}
                          onChange={(event) =>
                            handleRoleChange(user, event.target.value)
                          }
                          aria-label={`Modifier le rôle de ${user.name}`}
                        >
                          <option value="USER">USER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>

                        {updatingId === user._id && (
                          <RefreshCw
                            size={15}
                            className="admin-users-spin"
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="admin-users-note">
        <ShieldCheck size={16} />
        Seuls les administrateurs peuvent accéder à cette page.
        Un administrateur ne peut pas modifier son propre rôle.
      </p>
    </div>
  )
}

export default UsersManagement
