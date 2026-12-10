
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import { useFinance } from './FinanceContext'

const AppointmentsContext = createContext(null)

const STORAGE_KEY = 'studio-belle-appointments'
const CHECK_INTERVAL = 15000

function getDateKeyFromOffset(offset) {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + offset)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const initialAppointments = [
  {
    id: 1,
    date: getDateKeyFromOffset(0),
    start: '09:00',
    duration: 60,
    client: 'Maria Oliveira',
    service: 'Manicure',
    professionalId: 'camila',
    status: 'confirmado',
  },
  {
    id: 2,
    date: getDateKeyFromOffset(0),
    start: '10:30',
    duration: 90,
    client: 'Ana Costa',
    service: 'Design de sobrancelhas',
    professionalId: 'renata',
    status: 'confirmado',
  },
  {
    id: 3,
    date: getDateKeyFromOffset(0),
    start: '13:00',
    duration: 60,
    client: 'Juliana Lima',
    service: 'Escova',
    professionalId: 'beatriz',
    status: 'pendente',
  },
  {
    id: 4,
    date: getDateKeyFromOffset(-1),
    start: '09:30',
    duration: 60,
    client: 'Fernanda Alves',
    service: 'Manicure',
    professionalId: 'camila',
    status: 'concluido',
  },
  {
    id: 5,
    date: getDateKeyFromOffset(-1),
    start: '14:00',
    duration: 90,
    client: 'Laura Martins',
    service: 'Hidratação',
    professionalId: 'beatriz',
    status: 'concluido',
  },
  {
    id: 6,
    date: getDateKeyFromOffset(1),
    start: '10:00',
    duration: 120,
    client: 'Beatriz Souza',
    service: 'Alongamento de unhas',
    professionalId: 'camila',
    status: 'confirmado',
  },
  {
    id: 7,
    date: getDateKeyFromOffset(1),
    start: '15:00',
    duration: 60,
    client: 'Paula Mendes',
    service: 'Escova',
    professionalId: 'renata',
    status: 'pendente',
  },
  {
    id: 8,
    date: getDateKeyFromOffset(3),
    start: '11:00',
    duration: 60,
    client: 'Isabela Rocha',
    service: 'Design de sobrancelhas',
    professionalId: 'renata',
    status: 'confirmado',
  },
  {
    id: 9,
    date: getDateKeyFromOffset(3),
    start: '16:00',
    duration: 90,
    client: 'Carolina Lima',
    service: 'Corte e escova',
    professionalId: 'beatriz',
    status: 'confirmado',
  },
  {
    id: 10,
    date: getDateKeyFromOffset(8),
    start: '09:00',
    duration: 60,
    client: 'Amanda Ribeiro',
    service: 'Manicure',
    professionalId: 'camila',
    status: 'confirmado',
  },
  {
    id: 11,
    date: getDateKeyFromOffset(12),
    start: '13:30',
    duration: 90,
    client: 'Patrícia Nunes',
    service: 'Hidratação',
    professionalId: 'beatriz',
    status: 'pendente',
  },
  {
    id: 12,
    date: getDateKeyFromOffset(18),
    start: '10:00',
    duration: 60,
    client: 'Cláudia Ferreira',
    professionalId: 'renata',
    service: 'Design de sobrancelhas',
    status: 'confirmado',
  },
]

function loadAppointments() {
  try {
    const savedAppointments = localStorage.getItem(STORAGE_KEY)

    if (savedAppointments) {
      const parsedAppointments = JSON.parse(savedAppointments)

      if (Array.isArray(parsedAppointments)) {
        return parsedAppointments
      }
    }
  } catch (error) {
    console.error('Não foi possível carregar os agendamentos:', error)
  }

  return initialAppointments
}

function getAppointmentEnd(appointment) {
  if (!appointment.date || !appointment.start) {
    return null
  }

  const duration = Number(appointment.duration)

  if (!Number.isFinite(duration) || duration <= 0) {
    return null
  }

  const startDate = new Date(
    `${appointment.date}T${appointment.start}:00`,
  )

  if (Number.isNaN(startDate.getTime())) {
    return null
  }

  const endDate = new Date(startDate)
  endDate.setMinutes(endDate.getMinutes() + duration)

  return endDate
}

export function AppointmentsProvider({ children }) {
  const [appointments, setAppointments] = useState(loadAppointments)

  const { transactions, addTransaction } = useFinance()

  // Persiste os agendamentos.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(appointments),
      )
    } catch (error) {
      console.error('Não foi possível salvar os agendamentos:', error)
    }
  }, [appointments])

  // Cria um novo agendamento.
  function addAppointment(appointment) {
    setAppointments((current) => [
      ...current,
      appointment,
    ])
  }

  // Atualiza o status de um agendamento.
  function updateAppointmentStatus(id, status) {
    setAppointments((current) =>
      current.map((appointment) =>
        appointment.id === id
          ? { ...appointment, status }
          : appointment,
      ),
    )
  }

  // Verifica e conclui atendimentos que já terminaram.
  useEffect(() => {
    function checkCompletedAppointments() {
      const now = new Date()

      appointments.forEach((appointment) => {
        if (
          appointment.status !== 'pendente' &&
          appointment.status !== 'confirmado'
        ) {
          return
        }

        const endDate = getAppointmentEnd(appointment)

        // Ignora agendamentos inválidos ou que ainda não terminaram.
        if (!endDate || endDate > now) {
          return
        }

        const hasValidPrice =
          typeof appointment.servicePrice === 'number' &&
          Number.isFinite(appointment.servicePrice) &&
          appointment.servicePrice >= 0

        // Gera receita somente quando existe um preço válido.
        if (hasValidPrice) {
          const existingTransaction = transactions.find(
            (transaction) =>
              String(transaction.appointmentId) ===
                String(appointment.id) &&
              transaction.type === 'income',
          )

          if (!existingTransaction) {
            addTransaction({
              id: `appointment-${appointment.id}`,
              appointmentId: appointment.id,
              description: `Atendimento de ${appointment.service} — ${appointment.client}`,
              category: 'Serviços',
              date: appointment.date,
              amount: appointment.servicePrice,
              type: 'income',
              status: 'Concluído',
            })
          }
        }

        // Conclui o atendimento mesmo quando não existe preço.
        updateAppointmentStatus(
          appointment.id,
          'concluido',
        )
      })
    }

    // Verifica imediatamente ao abrir ou atualizar os dados.
    checkCompletedAppointments()

    // Continua verificando enquanto o sistema estiver aberto.
    const intervalId = setInterval(
      checkCompletedAppointments,
      CHECK_INTERVAL,
    )

    return () => clearInterval(intervalId)
  }, [appointments, transactions])

  return (
    <AppointmentsContext.Provider
      value={{
        appointments,
        addAppointment,
        updateAppointmentStatus,
      }}
    >
      {children}
    </AppointmentsContext.Provider>
  )
}

export function useAppointments() {
  const context = useContext(AppointmentsContext)

  if (!context) {
    throw new Error(
      'useAppointments deve ser utilizado dentro de AppointmentsProvider.',
    )
  }

  return context
}
