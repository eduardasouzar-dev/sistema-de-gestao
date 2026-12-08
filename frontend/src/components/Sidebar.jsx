
import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const menuItems = [
  { label: 'Visão geral', icon: '◫', path: '/' },
  { label: 'Agenda', icon: '▦', path: '/agenda' },
  { label: 'Clientes', icon: '♙', path: '/clientes' },
  { label: 'Serviços', icon: '✧', path: '/servicos' },
  { label: 'Financeiro', icon: '◷', path: '/financeiro' },
]

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-name">studio belle</span>
        <span className="brand-caption">BEAUTY MANAGEMENT</span>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-section-title">MENU PRINCIPAL</span>

        <nav className="sidebar-nav" aria-label="Navegação principal">
          {menuItems.map((item) => (
            <NavLink
              to={item.path}
              key={item.label}
              end={item.path === '/'}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-link-label">{item.label}</span>
              <span className="sidebar-active-indicator" />
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <a href="#" className="sidebar-link sidebar-settings">
          <span className="sidebar-icon">⚙</span>
          <span className="sidebar-link-label">Configurações</span>
        </a>

        <div className="sidebar-profile">
          <div className="profile-avatar">SB</div>

          <div className="profile-info">
            <strong>Administradora</strong>
            <span>Studio Belle</span>
          </div>

          <span className="profile-status" title="Perfil ativo" />
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
