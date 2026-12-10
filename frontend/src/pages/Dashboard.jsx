
import { useEffect, useMemo, useRef, useState } from 'react'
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

const NOTES_STORAGE_KEY = 'studio-belle-dashboard-notes'

const CURRENCY_FORMATTER = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const DATE_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
})

const TODAY_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
})

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
})

function loadDashboardNotes() {
  try {
    const savedNotes = localStorage.getItem(NOTES_STORAGE_KEY)

    if (!savedNotes) return []

    const parsedNotes = JSON.parse(savedNotes)

    if (Array.isArray(parsedNotes)) {
      return parsedNotes
    }

    // Preserva uma anotação salva na versão anterior do Dashboard.
    if (typeof parsedNotes === 'string' && parsedNotes.trim()) {
      return [
        {
          id: `legacy-${Date.now()}`,
          text: parsedNotes.trim(),
          createdAt: new Date().toISOString(),
        },
      ]
    }

    return []
  } catch (error) {
    // Se o conteúdo antigo era texto simples, preserva-o como anotação.
    try {
      const previousNotes = localStorage.getItem(NOTES_STORAGE_KEY)

      if (previousNotes?.trim()) {
        return [
          {
            id: `legacy-${Date.now()}`,
            text: previousNotes.trim(),
            createdAt: new Date().toISOString(),
          },
        ]
      }
    } catch (storageError) {
      console.error('Não foi possível carregar as anotações:', storageError)
    }

    console.error('Não foi possível carregar as anotações:', error)
    return []
  }
}

function formatCurrency(value) {
  return CURRENCY_FORMATTER.format(value)
}

function getDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getPeriodBounds(period, referenceDate = new Date()) {
  const start = new Date(referenceDate)
  const end = new Date(referenceDate)

  if (period === 'weekly') {
    const daysSinceMonday = (referenceDate.getDay() + 6) % 7

    start.setDate(referenceDate.getDate() - daysSinceMonday)
    end.setDate(start.getDate() + 6)
  }

  if (period === 'monthly') {
    start.setDate(1)
    end.setMonth(referenceDate.getMonth() + 1, 0)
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

function formatToday(date = new Date()) {
  return TODAY_FORMATTER.format(date)
}

function formatWeekday(date = new Date()) {
  const weekday = WEEKDAY_FORMATTER.format(date)
  return weekday.charAt(0).toUpperCase() + weekday.slice(1)
}

function formatAppointmentDate(dateKey) {
  if (!dateKey) return ''

  const date = new Date(`${dateKey}T12:00:00`)

  if (Number.isNaN(date.getTime())) return ''

  return DATE_FORMATTER.format(date).replace('.', '')
}

function formatNoteDate(dateString) {
  if (!dateString) return ''

  const date = new Date(dateString)

  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date).replace('.', '')
}

function getProfessionalName(professionalId) {
  return PROFESSIONALS[professionalId] || 'Profissional não identificada'
}

function getStatusLabel(status) {
  return STATUS_LABELS[status] || 'Status não informado'
}

function getAppointmentDateTime(appointment) {
  return `${appointment.date || ''}T${appointment.start || '00:00'}`
}

function Dashboard() {
  const { appointments = [] } = useAppointments()
  const { transactions = [] } = useFinance()

  const [activeModal, setActiveModal] = useState(false)
  const [revenuePeriod, setRevenuePeriod] = useState('monthly')
  const [notes, setNotes] = useState(loadDashboardNotes)
  const [noteDraft, setNoteDraft] = useState('')

  const modalRef = useRef(null)
  const modalTriggerRef = useRef(null)

  // Salva a lista de anotações automaticamente.
  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes))
    } catch (error) {
      console.error('Não foi possível salvar as anotações:', error)
    }
  }, [notes])

  function addNote(event) {
    event.preventDefault()

    const text = noteDraft.trim()

    if (!text) return

    const newNote = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `note-${Date.now()}`,
      text,
      createdAt: new Date().toISOString(),
    }

    setNotes((currentNotes) => [newNote, ...currentNotes])
    setNoteDraft('')
  }

  function deleteNote(noteId) {
    setNotes((currentNotes) =>
      currentNotes.filter((note) => note.id !== noteId),
    )
  }

  function clearNotes() {
    setNotes([])
  }

  const now = new Date()
  const today = getDateKey(now)

  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes(),
  ).padStart(2, '0')}`

  const periodBounds = getPeriodBounds(revenuePeriod, now)

  // Agendamentos registrados para hoje.
  const todayAppointments = useMemo(() => {
    return appointments
      .filter((appointment) => appointment.date === today)
      .sort((a, b) => (a.start || '').localeCompare(b.start || ''))
  }, [appointments, today])

  // Horários ativos, desconsiderando cancelamentos.
  const activeTodayAppointments = useMemo(() => {
    return todayAppointments.filter(
      (appointment) => appointment.status !== 'cancelado',
    )
  }, [todayAppointments])

  const pendingAppointments = useMemo(() => {
    return activeTodayAppointments.filter(
      (appointment) => appointment.status === 'pendente',
    )
  }, [activeTodayAppointments])

  const completedAppointments = useMemo(() => {
    return activeTodayAppointments.filter(
      (appointment) => appointment.status === 'concluido',
    )
  }, [activeTodayAppointments])

  const confirmedAppointments = useMemo(() => {
    return activeTodayAppointments.filter(
      (appointment) => appointment.status === 'confirmado',
    )
  }, [activeTodayAppointments])

  // Próximos três horários, incluindo os dias seguintes.
  const upcomingAppointments = useMemo(() => {
    return appointments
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
      .sort((a, b) =>
        getAppointmentDateTime(a).localeCompare(
          getAppointmentDateTime(b),
        ),
      )
      .slice(0, 3)
  }, [appointments, today, currentTime])

  // Faturamento do período selecionado.
  const revenue = useMemo(() => {
    return transactions
      .filter((transaction) => {
        return (
          transaction.type === 'income' &&
          transaction.status === 'Concluído' &&
          transaction.date >= periodBounds.start &&
          transaction.date <= periodBounds.end
        )
      })
      .reduce((total, transaction) => {
        return total + Number(transaction.amount || 0)
      }, 0)
  }, [transactions, periodBounds.start, periodBounds.end])

  const totalActive = activeTodayAppointments.length

  const completedPercentage = totalActive
    ? (completedAppointments.length / totalActive) * 100
    : 0

  const confirmedPercentage = totalActive
    ? (confirmedAppointments.length / totalActive) * 100
    : 0

  const pendingPercentage = totalActive
    ? (pendingAppointments.length / totalActive) * 100
    : 0

  function openModal(event) {
    modalTriggerRef.current = event.currentTarget
    setActiveModal(true)
  }

  function closeModal() {
    setActiveModal(false)
  }

  // Gerenciamento de foco e teclado do modal.
  useEffect(() => {
    if (!activeModal) return undefined

    const previousFocus = document.activeElement
    const modal = modalRef.current

    const focusableSelector = [
      'a[href]',
      'button:not([disabled])',
      'select:not([disabled])',
      'input:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(',')

    const focusableElements = modal?.querySelectorAll(focusableSelector)
    const firstFocusable = focusableElements?.[0]
    const lastFocusable = focusableElements?.[focusableElements.length - 1]

    firstFocusable?.focus()

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setActiveModal(false)
        return
      }

      if (event.key !== 'Tab' || !firstFocusable || !lastFocusable) return

      if (event.shiftKey && document.activeElement === firstFocusable) {
        event.preventDefault()
        lastFocusable.focus()
      } else if (
        !event.shiftKey &&
        document.activeElement === lastFocusable
      ) {
        event.preventDefault()
        firstFocusable.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)

      const trigger = modalTriggerRef.current

      if (trigger?.isConnected) {
        trigger.focus()
      } else if (previousFocus?.isConnected) {
        previousFocus.focus()
      }
    }
  }, [activeModal])

  return (
    <DashboardLayout>
      <div className="dashboard-page">
        {/* Cabeçalho */}
        <header className="dashboard-welcome">
          <div className="dashboard-welcome-content">
            <span className="section-eyebrow">Visão geral</span>

            <h2>O que temos para hoje?</h2>

            <p>
              Acompanhe os resultados e a rotina em um só lugar.
            </p>
          </div>

          <div
            className="dashboard-date"
            aria-label={`Hoje, ${formatWeekday()}, ${formatToday()}`}
          >
            <span className="dashboard-date-label">
              <span className="dashboard-date-indicator" aria-hidden="true" />
              Hoje
            </span>

            <strong>
              {formatWeekday()}, {formatToday()}
            </strong>
          </div>
        </header>

        {/* Composição principal em duas colunas */}
        <div className="dashboard-overview-grid">
          <section className="dashboard-main-card">
            {/* Resumo operacional */}
            <div className="dashboard-day-summary">
              <div className="dashboard-day-heading">
                <div>
                  <span className="section-eyebrow">Movimento do dia</span>
                  <h2>Agendamentos de hoje</h2>
                </div>

                <button
                  type="button"
                  className="dashboard-inline-link"
                  onClick={openModal}
                  aria-haspopup="dialog"
                >
                  Ver todos
                  <span aria-hidden="true">→</span>
                </button>
              </div>

              <div className="dashboard-total-row">
                <strong className="dashboard-total-value">
                  {String(totalActive).padStart(2, '0')}
                </strong>

                <span className="dashboard-total-caption">
                  {totalActive === 1 ? 'horário ativo' : 'horários ativos'}
                </span>
              </div>

              <div
                className="dashboard-status-bar"
                role="img"
                aria-label={`${completedAppointments.length} concluídos, ${confirmedAppointments.length} confirmados e ${pendingAppointments.length} pendentes`}
              >
                <span
                  className="dashboard-status-segment is-completed"
                  style={{ width: `${completedPercentage}%` }}
                />
                <span
                  className="dashboard-status-segment is-confirmed"
                  style={{ width: `${confirmedPercentage}%` }}
                />
                <span
                  className="dashboard-status-segment is-pending"
                  style={{ width: `${pendingPercentage}%` }}
                />
              </div>

              <div className="dashboard-status-legend">
                <div className="dashboard-legend-item">
                  <span className="dashboard-legend-dot is-completed" />
                  <div>
                    <strong>
                      {String(completedAppointments.length).padStart(2, '0')}
                    </strong>
                    <span>concluídos</span>
                  </div>
                </div>

                <div className="dashboard-legend-item">
                  <span className="dashboard-legend-dot is-confirmed" />
                  <div>
                    <strong>
                      {String(confirmedAppointments.length).padStart(2, '0')}
                    </strong>
                    <span>confirmados</span>
                  </div>
                </div>

                <div className="dashboard-legend-item">
                  <span className="dashboard-legend-dot is-pending" />
                  <div>
                    <strong>
                      {String(pendingAppointments.length).padStart(2, '0')}
                    </strong>
                    <span>pendentes</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Prévia dos próximos atendimentos */}
            <div className="dashboard-upcoming">
              <div className="dashboard-upcoming-heading">
                <div>
                  <h3>Próximos atendimentos</h3>
                  <p>Uma prévia dos próximos horários da equipe.</p>
                </div>

                <Link to="/agenda" className="dashboard-inline-link">
                  Ver agenda
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              {upcomingAppointments.length > 0 ? (
                <div className="dashboard-upcoming-list">
                  {upcomingAppointments.map((appointment, index) => (
                    <article
                      className={`dashboard-upcoming-item${
                        index === 0 ? ' is-next' : ''
                      }`}
                      key={appointment.id}
                    >
                      <div className="dashboard-upcoming-time">
                        <strong>{appointment.start}</strong>

                        {appointment.date !== today && (
                          <span>
                            {formatAppointmentDate(appointment.date)}
                          </span>
                        )}
                      </div>

                      <div className="dashboard-upcoming-info">
                        <strong>
                          {appointment.client || 'Cliente não informada'}
                        </strong>
                        <span>
                          {appointment.service || 'Serviço não informado'}
                        </span>
                        <small>
                          {getProfessionalName(appointment.professionalId)}
                        </small>
                      </div>

                      <span
                        className={`dashboard-status is-${appointment.status}`}
                      >
                        {getStatusLabel(appointment.status)}
                      </span>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="dashboard-upcoming-empty">
                  <span className="dashboard-empty-symbol" aria-hidden="true">
                    ✧
                  </span>

                  <div>
                    <strong>Nenhum próximo atendimento</strong>
                    <p>
                      Os próximos horários agendados aparecerão aqui.
                    </p>
                  </div>

                  <Link to="/agenda" className="dashboard-inline-link">
                    Consultar agenda
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              )}
            </div>
          </section>

          {/* Coluna lateral */}
          <aside className="dashboard-sidebar">
            {/* Anotações */}
            <section className="dashboard-notes-card">
              <div className="dashboard-notes-heading">
                <div className="dashboard-notes-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M13.5 5.5H7.75A2.25 2.25 0 0 0 5.5 7.75v10.5A2.25 2.25 0 0 0 7.75 20.5h8.5a2.25 2.25 0 0 0 2.25-2.25V12"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="m12 14 1.1-3.3 5.8-5.8a1.55 1.55 0 0 1 2.2 2.2l-5.8 5.8L12 14Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M9 10h2M9 13h1"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div>
                  <span className="section-eyebrow">Organização</span>
                  <h2>Anotações</h2>
                  <p>Um espaço para seus lembretes importantes.</p>
                </div>
              </div>

              {/* Campo para criar anotação */}
              <form className="dashboard-notes-form" onSubmit={addNote}>
                <label className="sr-only" htmlFor="dashboard-notes">
                  Escreva uma anotação
                </label>

                <textarea
                  id="dashboard-notes"
                  className="dashboard-notes-textarea"
                  value={noteDraft}
                  onChange={(event) => setNoteDraft(event.target.value)}
                  placeholder="Escreva uma anotação..."
                  maxLength={500}
                  rows={2}
                />

                <div className="dashboard-notes-form-footer">
                  <span>{noteDraft.length}/500</span>

                  <button
                    type="submit"
                    className="dashboard-notes-add"
                    disabled={!noteDraft.trim()}
                  >
                    <span aria-hidden="true">+</span>
                    Adicionar anotação
                  </button>
                </div>
              </form>

              {/* Lista de anotações salvas */}
              <div className="dashboard-notes-saved">
                <div className="dashboard-notes-saved-heading">
                  <h3>Anotações salvas</h3>

                  {notes.length > 0 && (
                    <span className="dashboard-notes-count">
                      {notes.length}
                    </span>
                  )}
                </div>

                {notes.length > 0 ? (
                  <>
                    <div className="dashboard-notes-list">
                      {notes.map((note) => (
                        <article
                          className="dashboard-note-item"
                          key={note.id}
                        >
                          <div className="dashboard-note-content">
                            <p>{note.text}</p>

                            <span>
                              {formatNoteDate(note.createdAt)}
                            </span>
                          </div>

                          <button
                            type="button"
                            className="dashboard-note-delete"
                            onClick={() => deleteNote(note.id)}
                            aria-label="Excluir anotação"
                            title="Excluir anotação"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              aria-hidden="true"
                            >
                              <path
                                d="M4.5 7h15M10 11v6M14 11v6M6.5 7l.7 13h9.6l.7-13M9 7V4.5h6V7"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>
                        </article>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="dashboard-notes-clear"
                      onClick={clearNotes}
                    >
                      Limpar todas as anotações
                    </button>
                  </>
                ) : (
                  <div className="dashboard-notes-empty">
                    <span aria-hidden="true">✧</span>
                    <p>
                      Suas anotações aparecerão aqui.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Faturamento complementar */}
            <section className="dashboard-revenue-card">
              <div className="dashboard-revenue-heading">
                <span className="section-eyebrow">
                  Acompanhamento financeiro
                </span>
                <h2>Faturamento</h2>
              </div>

              <span className="dashboard-revenue-label">
                {PERIOD_DETAILS[revenuePeriod]}
              </span>

              <strong className="dashboard-revenue-value">
                {formatCurrency(revenue)}
              </strong>

              <div className="dashboard-revenue-actions">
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

                <Link to="/financeiro" className="dashboard-inline-link">
                  Ver financeiro
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </section>
          </aside>
        </div>

        {/* Modal de agendamentos */}
        {activeModal && (
          <div
            className="dashboard-modal-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeModal()
              }
            }}
          >
            <section
              ref={modalRef}
              className="dashboard-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dashboard-modal-title"
              aria-describedby="dashboard-modal-description"
              tabIndex={-1}
            >
              <header className="dashboard-modal-header">
                <div>
                  <span className="section-eyebrow">
                    {formatToday()}
                  </span>

                  <h2 id="dashboard-modal-title">
                    Agendamentos de hoje
                  </h2>

                  <p id="dashboard-modal-description">
                    Todos os horários programados para hoje.
                  </p>
                </div>

                <button
                  type="button"
                  className="dashboard-modal-close"
                  onClick={closeModal}
                  aria-label="Fechar janela"
                >
                  ×
                </button>
              </header>

              {todayAppointments.length > 0 ? (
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
                        <strong>
                          {appointment.client || 'Cliente não informada'}
                        </strong>
                        <span>
                          {appointment.service || 'Serviço não informado'}
                        </span>
                        <small>
                          {getProfessionalName(appointment.professionalId)}
                        </small>
                      </div>

                      <span
                        className={`dashboard-status is-${appointment.status}`}
                      >
                        {getStatusLabel(appointment.status)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="dashboard-modal-empty">
                  <span aria-hidden="true">✧</span>
                  <h3>Nenhum agendamento para hoje</h3>
                  <p>
                    Os novos horários cadastrados aparecerão nesta lista.
                  </p>
                </div>
              )}

              <footer className="dashboard-modal-footer">
                <span>
                  {todayAppointments.length}{' '}
                  {todayAppointments.length === 1
                    ? 'agendamento registrado'
                    : 'agendamentos registrados'}
                </span>

                <button type="button" onClick={closeModal}>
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
