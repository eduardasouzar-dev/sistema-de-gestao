
import { createContext, useContext } from 'react'

const ServicesContext = createContext(null)

const initialServices = [
  {
    id: 1,
    name: 'Manicure',
    category: 'Unhas',
    duration: 60,
    price: 45,
    status: 'Ativo',
  },
  {
    id: 2,
    name: 'Pedicure',
    category: 'Unhas',
    duration: 60,
    price: 50,
    status: 'Ativo',
  },
  {
    id: 3,
    name: 'Design de sobrancelhas',
    category: 'Sobrancelhas',
    duration: 30,
    price: 50,
    status: 'Ativo',
  },
  {
    id: 4,
    name: 'Escova',
    category: 'Cabelos',
    duration: 60,
    price: 75,
    status: 'Ativo',
  },
  {
    id: 5,
    name: 'Hidratação capilar',
    category: 'Cabelos',
    duration: 90,
    price: 100,
    status: 'Ativo',
  },
]

function ServicesProvider({ children }) {
  return (
    <ServicesContext.Provider value={{ services: initialServices }}>
      {children}
    </ServicesContext.Provider>
  )
}

function useServices() {
  const context = useContext(ServicesContext)

  if (!context) {
    throw new Error(
      'useServices deve ser utilizado dentro de um ServicesProvider.',
    )
  }

  return context
}

export { ServicesProvider, useServices }
