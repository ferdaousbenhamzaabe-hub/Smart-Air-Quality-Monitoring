import { Menu, ChevronDown } from 'lucide-react'

function Navbar({ pageTitle, onMenuClick }) {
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
          <span>API à connecter</span>
        </div>

        <div className="topbar-divider" />

        <div className="user-profile">
          <div className="user-avatar">U</div>

          <div className="user-information">
            <strong>Utilisateur</strong>
            <span>Session locale</span>
          </div>

          <ChevronDown
            size={16}
            className="profile-chevron"
          />
        </div>
      </div>
    </header>
  )
}

export default Navbar