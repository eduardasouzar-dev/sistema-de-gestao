
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../layouts/DashboardLayout'
import { useAppointments } from '../context/AppointmentsContext'
import { useFinance } from '../context/FinanceContext'
import './Dashboard.css'

const PROFESSIONALS = {
  camila: 'Camila',
  renata: 'Renata',
  beatriz: 'Beatriz',
}

const STATUS_LABELS = {
  confirmado: 'Confirmado',
  pendente: 'Pendente',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
}

const PERIOD_LABELS = {
  daily: 'Diário',
  weekly: 'Semanal',
  monthly: 'Mensal',
  yearly: 'Anual',
}

const PERIOD_DETAILS = {
  daily: 'Faturamento de hoje',
  weekly: 'Faturamento desta semana',
  monthly: 'Faturamento deste mês',
  yearly: 'Faturamento deste ano',
}

const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)

function getDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getTodayKey() {
  return getDateKey(new Date())
}

function getPeriodBounds(period) {
  const today = new Date()
  const start = new Date(today)
  const end = new Date(today)

  if (period === 'weekly') {
    const daysSinceMonday = (today.getDay() + 6) % 7
    start.setDate(today.getDate() - daysSinceMonday)
    end.setDate(start.getDate() + 6)
  }

  if (period === 'monthly') {
    start.setDate(1)
    end.setMonth(today.getMonth() + 1, 0)
  }

  if (period === 'yearly') {
    start.setMonth(0, 1)
    end.setMonth(11, 31)
  }

  return {
    start: getDateKey(start),
    end: getDateKey(end),
  }
}

function formatToday() {
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
  }).format(new Date())
}

function Dashboard() {
  const { appointments } = useAppointments()
  const { transactions } = useFinance()

  const [activeModal, setActiveModal] = useState(null)
  const [revenuePeriod, setRevenuePeriod] = useState('monthly')

  const today = getTodayKey()
  const periodBounds = getPeriodBounds(revenuePeriod)

  const now = new Date()

  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes(),
  ).padStart(2, '0')}`

  const upcomingAppointments = appointments
    .filter((appointment) => {
      const isFuture =
        appointment.date > today ||
        (appointment.date === today && appointment.start >= currentTime)

      return (
        isFuture &&
        appointment.status !== 'cancelado' &&
        appointment.status !== 'concluido'
      )
    })
    .sort((a, b) => {
      return (
        a.date.localeCompare(b.date) ||
        a.start.localeCompare(b.start)
      )
    })
    .slice(0, 5)

  const todayAppointments = appointments
    .filter((appointment) => appointment.date === today)
    .sort((a, b) => a.start.localeCompare(b.start))

  const attendedClients = todayAppointments.reduce(
    (clients, appointment) => {
      if (appointment.status !== 'concluido') {
        return clients
      }

      const clientName = appointment.client?.trim()

      if (!clientName) {
        return clients
      }

      const normalizedName = clientName.toLocaleLowerCase('pt-BR')

      if (!clients.some((client) => client.key === normalizedName)) {
        clients.push({
          key: normalizedName,
          name: clientName,
        })
      }

      return clients
    },
    [],
  )

  const revenue = transactions
    .filter((transaction) => {
      return (
        transaction.type === 'income' &&
        transaction.status === 'Concluído' &&
        transaction.date >= periodBounds.start &&
        transaction.date <= periodBounds.end
      )
    })
    .reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0,
    )

  useEffect(() => {
    if (!activeModal) return

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setActiveModal(null)
      }
    }

    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [activeModal])

  return (
    <DashboardLayout>
      <div className="dashboard-page">
        <header className="dashboard-welcome">
          <div>
            <span className="section-eyebrow">VISÃO GERAL</span>
            <h2>O que temos para hoje?</h2>
            <p>
              Acompanhe os compromissos e os principais resultados do seu estúdio.
            </p>
          </div>
        </header>

        <section
          className="dashboard-indicators"
          aria-label="Indicadores do estúdio"
        >
          <button
            type="button"
            className="indicator-card"
            onClick={() => setActiveModal('appointments')}
            aria-label={`Ver ${todayAppointments.length} agendamentos de hoje`}
          >
            <span className="indicator-label">Agendamentos de hoje</span>
            <strong className="indicator-value">
              {String(todayAppointments.length).padStart(2, '0')}
            </strong>
            <span className="indicator-detail">
              Atendimentos previstos · Ver lista
            </span>
          </button>

          <button
            type="button"
            className="indicator-card"
            onClick={() => setActiveModal('clients')}
            aria-label={`Ver ${attendedClients.length} clientes atendidas hoje`}
          >
            <span className="indicator-label">Clientes atendidas</span>
            <strong className="indicator-value">
              {String(attendedClients.length).padStart(2, '0')}
            </strong>
            <span className="indicator-detail">
              Concluídos hoje · Ver lista
            </span>
          </button>

          <article className="indicator-card dashboard-revenue-card">
            <div className="dashboard-revenue-top">
              <span className="indicator-label">Faturamento</span>

              <label className="dashboard-revenue-period">
                <span className="sr-only">Período do faturamento</span>

                <select
                  value={revenuePeriod}
                  onChange={(event) => setRevenuePeriod(event.target.value)}
                  aria-label="Selecionar período do faturamento"
                >
                  {Object.entries(PERIOD_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <strong className="indicator-value">
              {formatCurrency(revenue)}
            </strong>

            <span className="indicator-detail">
              {PERIOD_DETAILS[revenuePeriod]}
            </span>
          </article>
        </section>

        <section className="appointments-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">ACOMPANHAMENTO</span>
              <h2>Próximos atendimentos</h2>
            </div>

            <Link to="/agenda" className="text-button">
              Ver agenda
            </Link>
          </div>

          {upcomingAppointments.length > 0 ? (
            <div className="upcoming-appointments-list">
              {upcomingAppointments.map((appointment) => (
                <article
                  className="upcoming-appointment-item"
                  key={appointment.id}
                >
                  <div className="upcoming-appointment-date">
                    <strong>{appointment.start}</strong>
                    <span>
                      {new Intl.DateTimeFormat('pt-BR', {
                        day: '2-digit',
                        month: 'short',
                      }).format(new Date(`${appointment.date}T12:00:00`))}
                    </span>
                  </div>

                  <div className="upcoming-appointment-info">
                    <strong>{appointment.client}</strong>
                    <span>{appointment.service}</span>
                    <small>
                      {PROFESSIONALS[appointment.professionalId] ||
                        'Profissional não identificada'}
                    </small>
                  </div>

                  <span
                    className={`dashboard-modal-status is-${appointment.status}`}
                  >
                    {STATUS_LABELS[appointment.status] || appointment.status}
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <div className="appointments-empty">
              <span className="empty-icon" aria-hidden="true">✧</span>
              <h3>Nenhum próximo atendimento</h3>
              <p>Os próximos horários agendados aparecerão aqui.</p>
            </div>
          )}
        </section>

        {activeModal && (
          <div
            className="dashboard-modal-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setActiveModal(null)
              }
            }}
          >
            <section
              className="dashboard-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dashboard-modal-title"
            >
              <header className="dashboard-modal-header">
                <div>
                  <span className="section-eyebrow">
                    {formatToday()}
                  </span>

                  <h2 id="dashboard-modal-title">
                    {activeModal === 'appointments'
                      ? 'Agendamentos de hoje'
                      : 'Clientes atendidas'}
                  </h2>

                  <p>
                    {activeModal === 'appointments'
                      ? 'Todos os horários programados para hoje.'
                      : 'Clientes que tiveram pelo menos um atendimento concluído hoje.'}
                  </p>
                </div>

                <button
                  type="button"
                  className="dashboard-modal-close"
                  onClick={() => setActiveModal(null)}
                  aria-label="Fechar janela"
                >
                  ×
                </button>
              </header>

              {activeModal === 'appointments' ? (
                todayAppointments.length > 0 ? (
                  <ul className="dashboard-modal-list">
                    {todayAppointments.map((appointment) => (
                      <li
                        className="dashboard-modal-item"
                        key={appointment.id}
                      >
                        <strong className="dashboard-modal-time">
                          {appointment.start}
                        </strong>

                        <div className="dashboard-modal-item-info">
                          <strong>{appointment.client}</strong>
                          <span>{appointment.service}</span>
                          <small>
                            {PROFESSIONALS[appointment.professionalId] ||
                              'Profissional não identificada'}
                          </small>
                        </div>

                        <span
                          className={`dashboard-modal-status is-${appointment.status}`}
                        >
                          {STATUS_LABELS[appointment.status] ||
                            appointment.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="dashboard-modal-empty">
                    <span aria-hidden="true">✧</span>
                    <h3>Nenhum agendamento para hoje</h3>
                    <p>Os novos horários cadastrados aparecerão nesta lista.</p>
                  </div>
                )
              ) : attendedClients.length > 0 ? (
                <ul className="dashboard-modal-list">
                  {attendedClients.map((client, index) => (
                    <li
                      className="dashboard-modal-item dashboard-client-item"
                      key={client.key}
                    >
                      <span className="dashboard-client-number">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <div className="dashboard-modal-item-info">
                        <strong>{client.name}</strong>
                        <span>Atendimento concluído</span>
                      </div>

                      <span className="dashboard-client-check" aria-label="Concluído">
                        ✓
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="dashboard-modal-empty">
                  <span aria-hidden="true">✧</span>
                  <h3>Nenhuma cliente atendida ainda</h3>
                  <p>
                    Quando um atendimento for marcado como concluído, a cliente aparecerá aqui.
                  </p>
                </div>
              )}

              <footer className="dashboard-modal-footer">
                <span>
                  {activeModal === 'appointments'
                    ? `${todayAppointments.length} agendamentos`
                    : `${attendedClients.length} clientes atendidas`}
                </span>

                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                >
                  Fechar
                </button>
              </footer>
            </section>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Dashboard
