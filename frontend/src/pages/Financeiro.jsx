
import { useState } from 'react'
import DashboardLayout from '../layouts/DashboardLayout'
import { useFinance } from '../context/FinanceContext'
import './Financeiro.css'

const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)

function Financeiro() {
  const [filter, setFilter] = useState('all')
  const { transactions } = useFinance()

  // Usa a data local para identificar corretamente o mês atual.
  const today = new Date()
  const currentMonth = `${today.getFullYear()}-${String(
    today.getMonth() + 1,
  ).padStart(2, '0')}`

  const monthlyTransactions = transactions.filter((transaction) =>
    transaction.date.startsWith(currentMonth)
  )

  const monthlyIncome = monthlyTransactions
    .filter(
      (transaction) =>
        transaction.type === 'income' &&
        transaction.status === 'Concluído'
    )
    .reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    )

  const monthlyExpense = monthlyTransactions
    .filter(
      (transaction) =>
        transaction.type === 'expense' &&
        transaction.status === 'Pago'
    )
    .reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    )

  const balance = monthlyIncome - monthlyExpense

  const balanceStatus =
    balance > 0 ? 'positive' : balance < 0 ? 'negative' : 'neutral'

  const balanceMessage =
    balance > 0
      ? 'Resultado positivo neste mês'
      : balance < 0
        ? 'Atenção: despesas acima das receitas'
        : 'Receitas e despesas equilibradas'

  const indicators = [
    {
      label: 'Receitas do mês',
      value: formatCurrency(monthlyIncome),
      detail: 'Total de entradas concluídas',
      icon: '↗',
      type: 'income',
    },
    {
      label: 'Despesas do mês',
      value: formatCurrency(monthlyExpense),
      detail: 'Total de saídas pagas',
      icon: '↘',
      type: 'expense',
    },
    {
      label: 'Saldo do mês',
      value: formatCurrency(balance),
      detail: balanceMessage,
      icon: balance > 0 ? '↗' : balance < 0 ? '↘' : '−',
      type: `balance ${balanceStatus}`,
    },
  ]

  const filteredTransactions = transactions
    .filter((transaction) => {
      if (filter === 'all') return true
      return transaction.type === filter
    })
    .sort((a, b) => {
      return (
        b.date.localeCompare(a.date) ||
        String(b.id).localeCompare(String(a.id))
      )
    })

  const currentMonthLabel = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(today)

  return (
    <DashboardLayout>
      <section className="finance-page">
        <header className="finance-heading">
          <div>
            <span className="section-eyebrow">CONTROLE DO NEGÓCIO</span>

            <h2>Gestão financeira</h2>

            <p>
              Acompanhe as receitas, despesas e resultados do seu estúdio.
            </p>
          </div>
        </header>

        <section
          className="finance-indicators"
          aria-label="Resumo financeiro do mês"
        >
          {indicators.map((item) => (
            <article
              className={`finance-card ${item.type}`}
              key={item.label}
            >
              <div className="finance-card-top">
                <span>{item.label}</span>

                <div className="finance-card-icon" aria-hidden="true">
                  {item.icon}
                </div>
              </div>

              <strong>{item.value}</strong>

              <p
                className={
                  item.type.includes('balance') ? 'balance-detail' : ''
                }
              >
                {item.type.includes('balance') && (
                  <span className="balance-indicator-dot" />
                )}

                {item.detail}
              </p>
            </article>
          ))}
        </section>

        <section className="finance-transactions">
          <div className="finance-transactions-heading">
            <div>
              <h3>Movimentações recentes</h3>

              <span>
                Confira as últimas entradas e saídas do estúdio.
              </span>
            </div>

            <span className="finance-period">
              <span className="period-dot" />

              {currentMonthLabel}
            </span>
          </div>

          <div className="finance-toolbar">
            <div
              className="finance-filters"
              role="group"
              aria-label="Filtrar movimentações"
            >
              <button
                type="button"
                className={filter === 'all' ? 'active' : ''}
                onClick={() => setFilter('all')}
                aria-pressed={filter === 'all'}
              >
                Todas
              </button>

              <button
                type="button"
                className={filter === 'income' ? 'active' : ''}
                onClick={() => setFilter('income')}
                aria-pressed={filter === 'income'}
              >
                <span className="filter-dot income-dot" />
                Entradas
              </button>

              <button
                type="button"
                className={filter === 'expense' ? 'active' : ''}
                onClick={() => setFilter('expense')}
                aria-pressed={filter === 'expense'}
              >
                <span className="filter-dot expense-dot" />
                Saídas
              </button>
            </div>

            <span className="finance-results-count">
              {filteredTransactions.length}{' '}
              {filteredTransactions.length === 1
                ? 'movimentação'
                : 'movimentações'}
            </span>
          </div>

          <div className="finance-table-wrapper">
            <table className="finance-table">
              <thead>
                <tr>
                  <th>DESCRIÇÃO</th>
                  <th>CATEGORIA</th>
                  <th>DATA</th>
                  <th>VALOR</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="transaction-description">
                      <span
                        className={`transaction-type-icon ${transaction.type}`}
                        aria-hidden="true"
                      >
                        {transaction.type === 'income' ? '↗' : '↘'}
                      </span>

                      {transaction.description}
                    </td>

                    <td>{transaction.category}</td>

                    <td>
                      {new Date(
                        `${transaction.date}T12:00:00`
                      ).toLocaleDateString('pt-BR')}
                    </td>

                    <td
                      className={`transaction-amount ${transaction.type}`}
                    >
                      {transaction.type === 'income' ? '+' : '−'}
                      {formatCurrency(transaction.amount)}
                    </td>

                    <td>
                      <span
                        className={`transaction-status ${transaction.type}`}
                      >
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan="5" className="finance-empty">
                      <div className="finance-empty-content">
                        <span className="finance-empty-icon">↗</span>

                        <strong>Nenhuma movimentação encontrada</strong>

                        <span>
                          Não há lançamentos nesta categoria no momento.
                        </span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </DashboardLayout>
  )
}

export default Financeiro
