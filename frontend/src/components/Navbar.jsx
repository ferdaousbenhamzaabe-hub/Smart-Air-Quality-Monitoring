
import { Menu, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function Navbar({ pageTitle, onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const displayName = user?.name || user?.email || 'Utilisateur'
  const initial = displayName.charAt(0).toUpperCase()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="menu-toggle"
          onClick={onMenuClick}
          aria-label="Ouvrir le menu"
        >
          <Menu size={23} />
        </button>

        <div className="breadcrumb">
          <span>Workspace</span>
          <span className="breadcrumb-separator">/</span>
          <strong>{pageTitle}</strong>
        </div>
      </div>

      <div className="topbar-right">
        <div className="api-status">
          <span className="status-dot" />
          <span>Session active</span>
        </div>

        <div className="topbar-divider" />

        <div className="user-profile">
          <div className="user-avatar">{initial}</div>

          <div className="user-information">
            <strong>{displayName}</strong>
            <span>{user?.role || 'USER'}</span>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
            title="Déconnexion"
            aria-label="Se déconnecter"
          >
            <LogOut size={17} />
            <span>Déconnexion</span>
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
