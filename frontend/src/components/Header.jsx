
import { useEffect, useRef, useState } from 'react'
import './Header.css'

function Header() {
  const [activePanel, setActivePanel] = useState(null)

  const headerActionsRef = useRef(null)

  const now = new Date()

  const today = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now)

  const hour = now.getHours()

  const greeting =
    hour >= 5 && hour < 12
      ? 'Bom dia'
      : hour >= 12 && hour < 18
        ? 'Boa tarde'
        : 'Boa noite'

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        headerActionsRef.current &&
        !headerActionsRef.current.contains(event.target)
      ) {
        setActivePanel(null)
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setActivePanel(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  function togglePanel(panel) {
    setActivePanel((current) => (current === panel ? null : panel))
  }

  return (
    <header className="dashboard-header">
      <div className="header-greeting">
        <div className="header-date-wrapper">
          <span className="header-date-indicator" />
          <span className="header-date">{today}</span>
        </div>

        <h1>
          {greeting}, <span>administradora.</span>
        </h1>

        <p>
          Veja o que está acontecendo no seu estúdio hoje.
        </p>
      </div>

      <div className="header-actions" ref={headerActionsRef}>
        {/* NOTIFICAÇÕES */}

        <div className="header-action-wrapper">
          <button
            type="button"
            className={`notification-button ${
              activePanel === 'notifications' ? 'is-open' : ''
            }`}
            aria-label="Abrir notificações"
            aria-expanded={activePanel === 'notifications'}
            aria-controls="header-notifications-panel"
            onClick={() => togglePanel('notifications')}
          >
            <svg
              className="notification-icon"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10 21h4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {activePanel === 'notifications' && (
            <div
              className="header-popover notification-panel"
              id="header-notifications-panel"
              role="region"
              aria-label="Notificações"
            >
              <div className="popover-heading">
                <div>
                  <span className="popover-eyebrow">CENTRAL DE AVISOS</span>
                  <h2>Notificações</h2>
                </div>

                <span className="popover-count">0</span>
              </div>

              <div className="notification-empty">
                <div className="notification-empty-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M10 21h4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <strong>Tudo em dia!</strong>
                <p>
                  Quando houver novidades sobre o estúdio, elas aparecerão
                  aqui.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* PERFIL */}

        <div className="header-action-wrapper">
          <button
            type="button"
            className={`header-profile-button ${
              activePanel === 'profile' ? 'is-open' : ''
            }`}
            aria-label="Abrir perfil"
            aria-expanded={activePanel === 'profile'}
            aria-controls="header-profile-panel"
            onClick={() => togglePanel('profile')}
          >
            <span className="header-avatar">SB</span>

            <span className="header-profile-chevron">
              <svg
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="m4 6 4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>

          {activePanel === 'profile' && (
            <div
              className="header-popover profile-panel"
              id="header-profile-panel"
              role="region"
              aria-label="Informações do perfil"
            >
              <div className="profile-panel-heading">
                <span className="profile-panel-avatar">SB</span>

                <div>
                  <strong>Administradora</strong>
                  <span>Studio Belle</span>
                </div>
              </div>

              <div className="profile-panel-divider" />

              <div className="profile-panel-status">
                <span className="profile-panel-status-dot" />
                <span>Acesso administrativo</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
