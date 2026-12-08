
import './Header.css'

function Header() {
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

  return (
    <header className="dashboard-header">
      <div className="header-greeting">
        <div className="header-date-wrapper">
          <span className="header-date-indicator" />
          <span className="header-date">{today}</span>
        </div>

        <h1>{greeting}, administradora.</h1>

        <p>Veja o que está acontecendo no seu estúdio hoje.</p>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="notification-button"
          aria-label="Notificações"
          title="Notificações"
        >
          <span className="notification-icon">♧</span>
          <span className="notification-dot" />
        </button>

        <div
          className="header-avatar"
          title="Administradora do Studio Belle"
        >
          SB
          <span className="header-avatar-status" />
        </div>
      </div>
    </header>
  )
}

export default Header
