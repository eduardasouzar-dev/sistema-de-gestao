
import { createContext, useContext, useEffect, useState } from 'react'

const FinanceContext = createContext(null)

const STORAGE_KEY = 'studio-belle-transactions'

const initialTransactions = [
  {
    id: 1,
    description: 'Atendimento de manicure',
    category: 'Serviços',
    date: '2026-12-08',
    amount: 45,
    type: 'income',
    status: 'Concluído',
  },
  {
    id: 2,
    description: 'Compra de materiais',
    category: 'Materiais',
    date: '2026-12-07',
    amount: 280,
    type: 'expense',
    status: 'Pago',
  },
  {
    id: 3,
    description: 'Design de sobrancelhas',
    category: 'Serviços',
    date: '2026-12-07',
    amount: 40,
    type: 'income',
    status: 'Concluído',
  },
  {
    id: 4,
    description: 'Conta de energia',
    category: 'Despesas fixas',
    date: '2026-12-05',
    amount: 195,
    type: 'expense',
    status: 'Pago',
  },
  {
    id: 5,
    description: 'Hidratação capilar',
    category: 'Serviços',
    date: '2026-12-04',
    amount: 90,
    type: 'income',
    status: 'Concluído',
  },
]

function loadTransactions() {
  try {
    const savedTransactions = localStorage.getItem(STORAGE_KEY)

    if (savedTransactions) {
      const parsedTransactions = JSON.parse(savedTransactions)

      if (Array.isArray(parsedTransactions)) {
        return parsedTransactions
      }
    }
  } catch (error) {
    console.error('Não foi possível carregar as transações:', error)
  }

  return initialTransactions
}

export function FinanceProvider({ children }) {
  const [transactions, setTransactions] = useState(loadTransactions)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
    } catch (error) {
      console.error('Não foi possível salvar as transações:', error)
    }
  }, [transactions])

  function addTransaction(transaction) {
    const newTransaction = {
      ...transaction,
      id: transaction.id ?? crypto.randomUUID(),
    }

    setTransactions((current) => {
      // Impede que um mesmo agendamento gere duas receitas.
      if (
        newTransaction.appointmentId != null &&
        current.some(
          (item) =>
            String(item.appointmentId) ===
            String(newTransaction.appointmentId),
        )
      ) {
        return current
      }

      return [newTransaction, ...current]
    })
  }

  function updateTransaction(id, updates) {
    setTransactions((current) =>
      current.map((transaction) =>
        transaction.id === id
          ? { ...transaction, ...updates }
          : transaction,
      ),
    )
  }

  function deleteTransaction(id) {
    setTransactions((current) =>
      current.filter((transaction) => transaction.id !== id),
    )
  }

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </FinanceContext.Provider>
  )
}

export function useFinance() {
  const context = useContext(FinanceContext)

  if (!context) {
    throw new Error(
      'useFinance deve ser utilizado dentro de FinanceProvider.',
    )
  }

  return context
}
