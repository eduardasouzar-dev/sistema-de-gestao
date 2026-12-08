
import { useState } from 'react'
import DashboardLayout from '../layouts/DashboardLayout'
import './Financeiro.css'

const monthlySummary = {
  income: 8450,
  expense: 2180,
}

const transactions = [
  {
    id: 1,
    description: 'Atendimento de manicure',
    category: 'Serviços',
    date: '08/12/2026',
    amount: 45,
    type: 'income',
    status: 'Concluído',
  },
  {
    id: 2,
    description: 'Compra de materiais',
    category: 'Materiais',
    date: '07/12/2026',
    amount: 280,
    type: 'expense',
    status: 'Pago',
  },
  {
    id: 3,
    description: 'Design de sobrancelhas',
    category: 'Serviços',
    date: '07/12/2026',
    amount: 40,
    type: 'income',
    status: 'Concluído',
  },
  {
    id: 4,
    description: 'Conta de energia',
    category: 'Despesas fixas',
    date: '05/12/2026',
    amount: 195,
    type: 'expense',
    status: 'Pago',
  },
  {
    id: 5,
    description: 'Hidratação capilar',
    category: 'Serviços',
    date: '04/12/2026',
    amount: 90,
    type: 'income',
    status: 'Concluído',
  },
]

const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)

function Financeiro() {
  const [filter, setFilter] = useState('all')

  const balance = monthlySummary.income - monthlySummary.expense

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
      value: formatCurrency(monthlySummary.income),
      detail: 'Total de entradas',
      icon: '↗',
      type: 'income',
    },
    {
      label: 'Despesas do mês',
      value: formatCurrency(monthlySummary.expense),
      detail: 'Total de saídas',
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

  const filteredTransactions = transactions.filter((transaction) => {
    if (filter === 'all') return true
    return transaction.type === filter
  })

  return (
    <DashboardLayout>
      <section className="finance-page">
        <div className="finance-heading">
          <div>
            <span className="section-eyebrow">CONTROLE DO NEGÓCIO</span>
            <h2>Financeiro</h2>
            <p>
              Acompanhe as receitas, despesas e resultados do seu estúdio.
            </p>
          </div>
        </div>

        <section className="finance-indicators">
          {indicators.map((item) => (
            <article
              className={`finance-card ${item.type}`}
              key={item.label}
            >
              <div className="finance-card-top">
                <span>{item.label}</span>
                <div className="finance-card-icon">{item.icon}</div>
              </div>

              <strong>{item.value}</strong>

              <p className={item.type.includes('balance') ? 'balance-detail' : ''}>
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
              <span>Confira as últimas entradas e saídas do estúdio.</span>
            </div>

            <span className="finance-period">
              <span className="period-dot" />
              Dezembro de 2026
            </span>
          </div>

          <div className="finance-toolbar">
            <div className="finance-filters" aria-label="Filtrar movimentações">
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
                      >
                        {transaction.type === 'income' ? '↗' : '↘'}
                      </span>
                      {transaction.description}
                    </td>

                    <td>{transaction.category}</td>
                    <td>{transaction.date}</td>

                    <td className={`transaction-amount ${transaction.type}`}>
                      {transaction.type === 'income' ? '+' : '−'}
                      {formatCurrency(transaction.amount)}
                    </td>

                    <td>
                      <span className={`transaction-status ${transaction.type}`}>
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan="5" className="finance-empty">
                      Nenhuma movimentação encontrada.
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
