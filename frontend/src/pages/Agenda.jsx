
import { useState } from 'react'
import DashboardLayout from '../layouts/DashboardLayout'
import './Agenda.css'

/* =========================================================
   DADOS DE DEMONSTRAÇÃO
========================================================= */

const WORKDAY = {
  start: '09:00',
  end: '18:00',
}

const PROFESSIONALS = {
  camila: { name: 'Camila', tone: 'champagne' },
  renata: { name: 'Renata', tone: 'bronze' },
  beatriz: { name: 'Beatriz', tone: 'olive' },
}

const STATUS = {
  confirmado: { label: 'Confirmado', tone: 'success' },
  pendente: { label: 'Pendente', tone: 'warning' },
  concluido: { label: 'Concluído', tone: 'neutral' },
  cancelado: { label: 'Cancelado', tone: 'danger' },
}

const initialAppointments = [
  {
    id: 1,
    dayOffset: 0,
    start: '09:00',
    duration: 60,
    client: 'Maria Oliveira',
    service: 'Manicure',
    professionalId: 'camila',
    status: 'confirmado',
  },
  {
    id: 2,
    dayOffset: 0,
    start: '10:30',
    duration: 90,
    client: 'Ana Costa',
    service: 'Design de sobrancelhas',
    professionalId: 'renata',
    status: 'confirmado',
  },
  {
    id: 3,
    dayOffset: 0,
    start: '13:00',
    duration: 60,
    client: 'Juliana Lima',
    service: 'Escova',
    professionalId: 'beatriz',
    status: 'pendente',
  },
  {
    id: 4,
    dayOffset: -1,
    start: '09:30',
    duration: 60,
    client: 'Fernanda Alves',
    service: 'Manicure',
    professionalId: 'camila',
    status: 'concluido',
  },
  {
    id: 5,
    dayOffset: -1,
    start: '14:00',
    duration: 90,
    client: 'Laura Martins',
    service: 'Hidratação',
    professionalId: 'beatriz',
    status: 'concluido',
  },
  {
    id: 6,
    dayOffset: 1,
    start: '10:00',
    duration: 120,
    client: 'Beatriz Souza',
    service: 'Alongamento de unhas',
    professionalId: 'camila',
    status: 'confirmado',
  },
  {
    id: 7,
    dayOffset: 1,
    start: '15:00',
    duration: 60,
    client: 'Paula Mendes',
    service: 'Escova',
    professionalId: 'renata',
    status: 'pendente',
  },
  {
    id: 8,
    dayOffset: 3,
    start: '11:00',
    duration: 60,
    client: 'Isabela Rocha',
    service: 'Design de sobrancelhas',
    professionalId: 'renata',
    status: 'confirmado',
  },
  {
    id: 9,
    dayOffset: 3,
    start: '16:00',
    duration: 90,
    client: 'Carolina Lima',
    service: 'Corte e escova',
    professionalId: 'beatriz',
    status: 'confirmado',
  },
  {
    id: 10,
    dayOffset: 8,
    start: '09:00',
    duration: 60,
    client: 'Amanda Ribeiro',
    service: 'Manicure',
    professionalId: 'camila',
    status: 'confirmado',
  },
  {
    id: 11,
    dayOffset: 12,
    start: '13:30',
    duration: 90,
    client: 'Patrícia Nunes',
    service: 'Hidratação',
    professionalId: 'beatriz',
    status: 'pendente',
  },
  {
    id: 12,
    dayOffset: 18,
    start: '10:00',
    duration: 60,
    client: 'Cláudia Ferreira',
    service: 'Design de sobrancelhas',
    professionalId: 'renata',
    status: 'confirmado',
  },
]

const PERIODS = [
  { id: 'day', label: 'Dia' },
  { id: 'week', label: 'Semana' },
  { id: 'month', label: 'Mês' },
]

const EMPTY_FORM = {
  client: '',
  service: '',
  start: '09:00',
  professionalId: 'camila',
}

/* =========================================================
   FUNÇÕES AUXILIARES
========================================================= */

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function formatDuration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours === 0) return `${minutes}min`
  if (minutes === 0) return `${hours}h`

  return `${hours}h ${minutes}min`
}

function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`
}

function addDays(date, amount) {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

function getDateForOffset(offset) {
  const today = new Date()
  today.setHours(12, 0, 0, 0)

  return addDays(today, offset)
}

function getDateKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

function getPeriodRange(period) {
  const today = new Date()
  today.setHours(12, 0, 0, 0)

  if (period === 'day') {
    return { start: today, end: today }
  }

  if (period === 'week') {
    const dayOfWeek = today.getDay()
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
    const start = addDays(today, mondayOffset)

    return {
      start,
      end: addDays(start, 6),
    }
  }

  return {
    start: new Date(today.getFullYear(), today.getMonth(), 1, 12),
    end: new Date(today.getFullYear(), today.getMonth() + 1, 0, 12),
  }
}

function formatLongDate(date) {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date)
}

function formatDateHeading(date) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
  }).format(date)
}

function formatPeriodRange(period) {
  const { start, end } = getPeriodRange(period)

  if (period === 'day') {
    return formatDateHeading(start)
  }

  if (period === 'month') {
    return new Intl.DateTimeFormat('pt-BR', {
      month: 'long',
      year: 'numeric',
    }).format(start)
  }

  const sameMonth = start.getMonth() === end.getMonth()

  const firstDay = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
  }).format(start)

  const lastDay = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
  }).format(end)

  if (sameMonth) {
    const month = new Intl.DateTimeFormat('pt-BR', {
      month: 'long',
    }).format(start)

    return `${firstDay} a ${lastDay.replace(/ de .*/, '')} de ${month}`
  }

  const firstMonth = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
  }).format(start)

  const lastMonth = new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'short',
  }).format(end)

  return `${firstMonth} — ${lastMonth}`
}

function groupByDate(items) {
  const groups = new Map()

  items.forEach((item) => {
    const date = getDateForOffset(item.dayOffset)
    const key = getDateKey(date)

    if (!groups.has(key)) {
      groups.set(key, {
        date,
        appointments: [],
      })
    }

    groups.get(key).appointments.push(item)
  })

  return Array.from(groups.values())
}

/* =========================================================
   COMPONENTE
========================================================= */

function Agenda() {
  const [period, setPeriod] = useState('day')
  const [appointments, setAppointments] = useState(initialAppointments)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState(EMPTY_FORM)

  const today = new Date()
  const weekday = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
  }).format(today)

  const { start: periodStart, end: periodEnd } = getPeriodRange(period)

  const visibleAppointments = appointments
    .filter((item) => {
      const date = getDateForOffset(item.dayOffset)

      return date >= periodStart && date <= periodEnd
    })
    .sort((a, b) => {
      if (a.dayOffset !== b.dayOffset) {
        return a.dayOffset - b.dayOffset
      }

      return toMinutes(a.start) - toMinutes(b.start)
    })

  const activeAppointments = visibleAppointments.filter(
    (item) => item.status !== 'cancelado',
  )

  const confirmedCount = activeAppointments.filter(
    (item) =>
      item.status === 'confirmado' || item.status === 'concluido',
  ).length

  const pendingCount = activeAppointments.filter(
    (item) => item.status === 'pendente',
  ).length

  const bookedMinutes = activeAppointments.reduce(
    (total, item) => total + item.duration,
    0,
  )

  const workdayMinutes =
    toMinutes(WORKDAY.end) - toMinutes(WORKDAY.start)

  const freeMinutes = Math.max(workdayMinutes - bookedMinutes, 0)

  const daysWithAppointments = new Set(
    activeAppointments.map((item) => item.dayOffset),
  ).size

  const appointmentGroups = groupByDate(visibleAppointments)

  const periodTitle = {
    day: 'Programação do dia',
    week: 'Programação da semana',
    month: 'Programação do mês',
  }[period]

  function handleInputChange(event) {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function handleCloseModal() {
    setFormData(EMPTY_FORM)
    setIsModalOpen(false)
  }

  function handleSubmit(event) {
    event.preventDefault()

    const newAppointment = {
      id: Date.now(),
      dayOffset: 0,
      start: formData.start,
      duration: 60,
      client: formData.client.trim(),
      service: formData.service.trim(),
      professionalId: formData.professionalId,
      status: 'pendente',
    }

    setAppointments((current) => [...current, newAppointment])
    setPeriod('day')
    handleCloseModal()
  }

  return (
    <DashboardLayout>
      <main className="agenda-page">
        {/* CABEÇALHO */}

        <header className="agenda-heading">
          <div className="agenda-heading-copy">
            <span className="agenda-eyebrow">ROTINA DO ESTÚDIO</span>
            <h1>Agenda<span>.</span></h1>
            <p>Organize os encontros, acompanhe os horários e cuide de cada detalhe.</p>
          </div>

          <button
            type="button"
            className="agenda-new-button"
            onClick={() => setIsModalOpen(true)}
          >
            <span aria-hidden="true">+</span>
            Novo agendamento
          </button>
        </header>

        {/* CONTEXTO E SELETOR DE PERÍODO */}

        <section className="agenda-date-panel">
          <div className="agenda-date-main">
            <span className="agenda-date-kicker">
              {period === 'day' ? weekday : 'PERÍODO SELECIONADO'}
            </span>

            <h2>{formatPeriodRange(period)}</h2>

            <span className="agenda-work-hours">
              Expediente · {WORKDAY.start} às {WORKDAY.end}
            </span>
          </div>

          <div className="agenda-date-controls">
            <span className="agenda-control-label">VISUALIZAÇÃO</span>

            <div
              className="agenda-period-selector"
              role="group"
              aria-label="Período da agenda"
            >
              {PERIODS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={period === item.id ? 'active' : ''}
                  aria-pressed={period === item.id}
                  onClick={() => setPeriod(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* RESUMO */}

        <section className="agenda-summary" aria-label="Resumo da agenda">
          <article className="agenda-stat-card">
            <span className="agenda-stat-label">Atendimentos</span>
            <strong>{String(activeAppointments.length).padStart(2, '0')}</strong>
            <span className="agenda-stat-caption">
              {period === 'day' ? 'Programados para hoje' : 'No período selecionado'}
            </span>
          </article>

          <article className="agenda-stat-card">
            <span className="agenda-stat-label">Confirmados e concluídos</span>
            <strong>{String(confirmedCount).padStart(2, '0')}</strong>
            <span className="agenda-stat-caption">
              {pendingCount > 0
                ? `${pluralize(pendingCount, 'agendamento pendente', 'agendamentos pendentes')}`
                : 'Nenhuma confirmação pendente'}
            </span>
          </article>

          <article className="agenda-stat-card agenda-stat-last">
            <span className="agenda-stat-label">
              {period === 'day' ? 'Tempo livre estimado' : 'Dias com atendimento'}
            </span>
            <strong>
              {period === 'day'
                ? formatDuration(freeMinutes)
                : String(daysWithAppointments).padStart(2, '0')}
            </strong>
            <span className="agenda-stat-caption">
              {period === 'day'
                ? `Dentro do expediente de ${WORKDAY.start} às ${WORKDAY.end}`
                : 'Dias com horários programados'}
            </span>
          </article>
        </section>

        {/* PROGRAMAÇÃO */}

        <section className="agenda-schedule" aria-labelledby="agenda-schedule-title">
          <header className="agenda-schedule-heading">
            <div>
              <span className="agenda-section-kicker">ACOMPANHAMENTO</span>
              <h2 id="agenda-schedule-title">{periodTitle}</h2>
              <p>
                {period === 'day'
                  ? 'Cada horário, cada atendimento, em um só lugar.'
                  : 'Acompanhe os compromissos ao longo do período.'}
              </p>
            </div>

            <span className="agenda-appointment-count">
              {pluralize(activeAppointments.length, 'atendimento', 'atendimentos')}
            </span>
          </header>

          {visibleAppointments.length === 0 ? (
            <div className="agenda-empty">
              <span className="agenda-empty-symbol" aria-hidden="true">✳</span>
              <div>
                <h3>Nenhum atendimento neste período</h3>
                <p>Este espaço está livre. Que tal organizar um novo horário?</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
              >
                Criar agendamento
              </button>
            </div>
          ) : (
            <div className="agenda-timeline">
              {appointmentGroups.map((group) => (
                <section
                  className="agenda-day-group"
                  key={getDateKey(group.date)}
                >
                  {period !== 'day' && (
                    <header className="agenda-day-heading">
                      <span>{formatLongDate(group.date)}</span>
                      <span>
                        {pluralize(
                          group.appointments.length,
                          'horário',
                          'horários',
                        )}
                      </span>
                    </header>
                  )}

                  <ul className="agenda-appointments">
                    {group.appointments.map((appointment) => {
                      const professional =
                        PROFESSIONALS[appointment.professionalId]

                      const status = STATUS[appointment.status]

                      return (
                        <li
                          key={appointment.id}
                          className={`agenda-appointment is-${appointment.status}`}
                        >
                          <div className="agenda-appointment-time">
                            <strong>{appointment.start}</strong>
                            <span>{formatDuration(appointment.duration)}</span>
                          </div>

                          <span
                            className={`agenda-appointment-marker ${professional.tone}`}
                            aria-hidden="true"
                          />

                          <div className="agenda-appointment-details">
                            <strong>{appointment.client}</strong>
                            <span>{appointment.service}</span>
                            <small>
                              <span className={`professional-dot ${professional.tone}`} />
                              {professional.name}
                            </small>
                          </div>

                          <span className={`agenda-status-badge ${status.tone}`}>
                            <span className="status-dot" aria-hidden="true" />
                            {status.label}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}

          <footer className="agenda-schedule-footer">
            <div className="agenda-legend">
              <span><i className="legend-dot champagne" /> Camila</span>
              <span><i className="legend-dot bronze" /> Renata</span>
              <span><i className="legend-dot olive" /> Beatriz</span>
            </div>

            <span className="agenda-footer-note">STUDIO BELLE · AGENDA</span>
          </footer>
        </section>

        {/* MODAL DE NOVO AGENDAMENTO */}

        {isModalOpen && (
          <div
            className="agenda-modal-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                handleCloseModal()
              }
            }}
          >
            <section
              className="agenda-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="agenda-modal-title"
            >
              <header className="agenda-modal-heading">
                <div>
                  <span className="agenda-section-kicker">NOVO HORÁRIO</span>
                  <h2 id="agenda-modal-title">Novo agendamento</h2>
                  <p>Adicione um atendimento à programação de hoje.</p>
                </div>

                <button
                  type="button"
                  className="agenda-modal-close"
                  onClick={handleCloseModal}
                  aria-label="Fechar"
                >
                  ×
                </button>
              </header>

              <form className="agenda-form" onSubmit={handleSubmit}>
                <label>
                  Nome da cliente
                  <input
                    type="text"
                    name="client"
                    placeholder="Digite o nome completo"
                    value={formData.client}
                    onChange={handleInputChange}
                    required
                  />
                </label>

                <label>
                  Serviço
                  <input
                    type="text"
                    name="service"
                    placeholder="Ex.: Manicure"
                    value={formData.service}
                    onChange={handleInputChange}
                    required
                  />
                </label>

                <div className="agenda-form-row">
                  <label>
                    Horário
                    <input
                      type="time"
                      name="start"
                      min={WORKDAY.start}
                      max={WORKDAY.end}
                      value={formData.start}
                      onChange={handleInputChange}
                      required
                    />
                  </label>

                  <label>
                    Profissional
                    <select
                      name="professionalId"
                      value={formData.professionalId}
                      onChange={handleInputChange}
                    >
                      {Object.entries(PROFESSIONALS).map(([id, professional]) => (
                        <option key={id} value={id}>
                          {professional.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="agenda-form-actions">
                  <button
                    type="button"
                    className="agenda-cancel-button"
                    onClick={handleCloseModal}
                  >
                    Cancelar
                  </button>

                  <button type="submit" className="agenda-save-button">
                    Salvar agendamento
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </DashboardLayout>
  )
}

export default Agenda
