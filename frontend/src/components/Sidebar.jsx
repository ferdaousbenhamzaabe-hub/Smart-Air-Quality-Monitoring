
import { NavLink } from 'react-router-dom'
import {
  Activity,
  LayoutDashboard,
  MapPinned,
  Cpu,
  Bell,
  Users,
  Server,
  ClipboardList,
  Wind,
} from 'lucide-react'

import { useAuth } from '../contexts/AuthContext'

const monitoringLinks = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Classement des zones',
    path: '/zones-ranking',
    icon: MapPinned,
  },
  {
    label: 'Nœuds',
    path: '/nodes',
    icon: Cpu,
  },
  {
    label: 'Alertes',
    path: '/alerts',
    icon: Bell,
  },
]

const adminLinks = [
  {
    label: 'Utilisateurs',
    path: '/admin/users',
    icon: Users,
  },
  {
    label: 'Gestion des nœuds',
    path: '/admin/nodes',
    icon: Server,
  },
  {
    label: 'Journal d’audit',
    path: '/admin/audit',
    icon: ClipboardList,
  },
]

function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth()

  return (
    <>
      <button
        className={`sidebar-overlay ${isOpen ? 'is-visible' : ''}`}
        onClick={onClose}
        aria-label="Fermer le menu"
        tabIndex={isOpen ? 0 : -1}
      />

      <aside className={`sidebar ${isOpen ? 'is-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Wind size={25} />
          </div>

          <div className="brand-text">
            <strong>AIR MONITOR</strong>
            <span>Smart Air Quality</span>
          </div>
        </div>

        <div className="sidebar-content">
          <p className="sidebar-section-label">GÉNÉRAL</p>

          <nav className="sidebar-nav">
            {monitoringLinks.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'active' : ''}`
                  }
                  onClick={onClose}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>

          {user?.role === 'ADMIN' && (
            <>
              <p className="sidebar-section-label admin-label">
                ADMINISTRATION
              </p>

              <nav className="sidebar-nav">
                {adminLinks.map((item) => {
                  const Icon = item.icon

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `sidebar-link ${isActive ? 'active' : ''}`
                      }
                      onClick={onClose}
                    >
                      <Icon size={19} />
                      <span>{item.label}</span>
                    </NavLink>
                  )
                })}
              </nav>
            </>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="footer-icon">
            <Activity size={20} />
          </div>

          <div>
            <strong>Smart Monitoring</strong>
            <span>Interface frontend</span>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
