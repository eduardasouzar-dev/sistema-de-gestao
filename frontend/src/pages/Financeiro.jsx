import { useMemo, useState } from 'react'
import DashboardLayout from '../layouts/DashboardLayout'
import { useFinance } from '../context/FinanceContext'
import { useAppointments } from '../context/AppointmentsContext'
import './Financeiro.css'

const formatCurrency = (value) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)

const formatShortCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

function getMonthKey(date) {
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1,
  ).padStart(2, '0')}`
}

function getLastMonths(quantity) {
  const today = new Date()

  return Array.from({ length: quantity }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth() - quantity + 1 + index,
      1,
    )

    return {
      key: getMonthKey(date),
      label: new Intl.DateTimeFormat('pt-BR', {
        month: 'short',
      })
        .format(date)
        .replace('.', ''),
      fullLabel: new Intl.DateTimeFormat('pt-BR', {
        month: 'long',
        year: 'numeric',
      }).format(date),
    }
  })
}

// Normaliza o nome para identificar a categoria sem depender
// de maiúsculas, minúsculas ou acentuação.
function normalizeCategory(category) {
  return String(category || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

function isFixedExpenseCategory(category) {
  return normalizeCategory(category) === 'despesas fixas'
}

function isMaterialsExpenseCategory(category) {
  return normalizeCategory(category) === 'materiais'
}

function Financeiro() {
  const [filter, setFilter] = useState('all')
  const [period, setPeriod] = useState('6')

  const { transactions } = useFinance()
  const { appointments } = useAppointments()

  const months = useMemo(
    () => getLastMonths(Number(period)),
    [period],
  )

  const firstMonth = months[0]?.key
  const lastMonth = months[months.length - 1]?.key

  const periodTransactions = transactions.filter(
    (transaction) =>
      transaction.date >= `${firstMonth}-01` &&
      transaction.date <= `${lastMonth}-31`,
  )

  const incomeTransactions = periodTransactions.filter(
    (transaction) =>
      transaction.type === 'income' &&
      transaction.status === 'Concluído',
  )

  const expenseTransactions = periodTransactions.filter(
    (transaction) =>
      transaction.type === 'expense' &&
      transaction.status === 'Pago',
  )

  const monthlyIncome = incomeTransactions.reduce(
    (total, transaction) =>
      total + Number(transaction.amount || 0),
    0,
  )

  const monthlyExpense = expenseTransactions.reduce(
    (total, transaction) =>
      total + Number(transaction.amount || 0),
    0,
  )

  const balance = monthlyIncome - monthlyExpense

  // Ticket médio calculado somente com receitas vinculadas
  // a atendimentos.
  const serviceTransactions = incomeTransactions.filter(
    (transaction) =>
      transaction.appointmentId != null,
  )

  const averageTicket = serviceTransactions.length
    ? monthlyIncomeFromServices(serviceTransactions) /
      serviceTransactions.length
    : 0

  // Atendimentos concluídos no período selecionado.
  const completedAppointments = appointments.filter(
    (appointment) =>
      appointment.status === 'concluido' &&
      appointment.date >= `${firstMonth}-01` &&
      appointment.date <= `${lastMonth}-31`,
  )

  const balanceStatus =
    balance > 0
      ? 'positive'
      : balance < 0
        ? 'negative'
        : 'neutral'

  const balanceMessage =
    balance > 0
      ? 'Resultado positivo no período'
      : balance < 0
        ? 'Despesas acima das receitas'
        : 'Receitas e despesas equilibradas'

  const indicators = [
    {
      label: 'Receitas do período',
      value: formatCurrency(monthlyIncome),
      detail: 'Entradas concluídas',
      icon: '↗',
      type: 'income',
    },
    {
      label: 'Despesas do período',
      value: formatCurrency(monthlyExpense),
      detail: 'Saídas pagas',
      icon: '↘',
      type: 'expense',
    },
    {
      label: 'Saldo do período',
      value: formatCurrency(balance),
      detail: balanceMessage,
      icon: balance > 0 ? '↗' : balance < 0 ? '↘' : '−',
      type: `balance ${balanceStatus}`,
    },
    {
      label: 'Ticket médio',
      value: formatCurrency(averageTicket),
      detail: 'Média por atendimento com receita registrada',
      icon: '◉',
      type: 'ticket',
    },
    {
      label: 'Atendimentos',
      value: completedAppointments.length.toString(),
      detail: 'Atendimentos concluídos',
      icon: '✓',
      type: 'appointments',
    },
  ]

  // Dados mensais para o gráfico de evolução.
  const evolutionData = months.map((month) => {
    const monthTransactions = periodTransactions.filter(
      (transaction) =>
        transaction.date.startsWith(month.key),
    )

    const income = monthTransactions
      .filter(
        (transaction) =>
          transaction.type === 'income' &&
          transaction.status === 'Concluído',
      )
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount || 0),
        0,
      )

    const expense = monthTransactions
      .filter(
        (transaction) =>
          transaction.type === 'expense' &&
          transaction.status === 'Pago',
      )
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount || 0),
        0,
      )

    return {
      ...month,
      income,
      expense,
    }
  })

  const chartMaximum = Math.max(
    ...evolutionData.flatMap((month) => [
      month.income,
      month.expense,
    ]),
    1,
  )

  // Agrupa as despesas pagas por categoria.
  const categoryTotals = expenseTransactions.reduce(
    (categories, transaction) => {
      const category = transaction.category || 'Outros'
      const amount = Number(transaction.amount || 0)

      categories[category] =
        (categories[category] || 0) + amount

      return categories
    },
    {},
  )

  // Paleta exclusiva do gráfico de despesas por categoria.
  const categoryColors = [
    '#B9B7D9',
    '#DCD9EB',
  ]

  const expenseCategories = Object.entries(categoryTotals)
    .map(([name, value]) => ({
      name,
      value,
      isFixed: isFixedExpenseCategory(name),
      isMaterials: isMaterialsExpenseCategory(name),
    }))
    .sort((a, b) => b.value - a.value)

  const totalCategorizedExpenses = expenseCategories.reduce(
    (total, category) => total + category.value,
    0,
  )

  // Materiais e Despesas fixas possuem cores permanentes.
  // As demais categorias recebem as variações de lilás.
  let categoryOffset = 0
  let otherCategoryIndex = 0

  const donutSegments = expenseCategories.map((category) => {
    const percentage =
      totalCategorizedExpenses > 0
        ? (category.value / totalCategorizedExpenses) * 100
        : 0

    let color

    if (category.isMaterials) {
      color = '#6865A8'
    } else if (category.isFixed) {
      color = '#9290C5'
    } else {
      color =
        categoryColors[
          otherCategoryIndex % categoryColors.length
        ]

      otherCategoryIndex += 1
    }

    const segment = {
      ...category,
      percentage,
      color,
      start: categoryOffset,
      end: categoryOffset + percentage,
    }

    categoryOffset += percentage

    return segment
  })

  const donutBackground = donutSegments.length
    ? `conic-gradient(${donutSegments
        .map(
          (segment) =>
            `${segment.color} ${segment.start}% ${segment.end}%`,
        )
        .join(', ')})`
    : '#F0EFF8'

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

  const periodLabel =
    `${months[0]?.fullLabel} — ${months[months.length - 1]?.fullLabel}`

  return (
    <DashboardLayout>
      <section className="finance-page">
        <header className="finance-heading">
          <div>
            <span className="section-eyebrow">
              CONTROLE DO NEGÓCIO
            </span>

            <h2>Gestão financeira</h2>

            <p>
              Acompanhe as receitas, despesas e resultados do seu estúdio.
            </p>
          </div>

          <label className="finance-period-selector">
            <span>Período de análise</span>

            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="6">Últimos 6 meses</option>
              <option value="12">Últimos 12 meses</option>
            </select>
          </label>
        </header>

        <section
          className="finance-indicators"
          aria-label="Resumo financeiro do período"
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
                  item.type.includes('balance')
                    ? 'balance-detail'
                    : ''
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

        <section
          className="finance-charts"
          aria-label="Análise financeira"
        >
          <article className="finance-chart-card finance-evolution">
            <div className="finance-chart-heading">
              <div>
                <h3>Evolução financeira</h3>

                <p>
                  Comparativo entre receitas e despesas.
                </p>
              </div>

              <span className="finance-chart-period">
                {period} meses
              </span>
            </div>

            <div className="finance-chart-legend">
              <span>
                <i className="legend-income" />
                Receitas
              </span>

              <span>
                <i className="legend-expense" />
                Despesas
              </span>
            </div>

            <div className="finance-bar-chart">
              {evolutionData.map((month) => (
                <div
                  className="finance-bar-group"
                  key={month.key}
                  aria-label={`${month.fullLabel}: receitas ${formatCurrency(month.income)}, despesas ${formatCurrency(month.expense)}`}
                >
                  <div className="finance-bars">
                    <div className="finance-bar-column">
                      <span
                        className="finance-bar income-bar"
                        style={{
                          height: `${(month.income / chartMaximum) * 100}%`,
                        }}
                        title={`Receitas: ${formatCurrency(month.income)}`}
                      />
                    </div>

                    <div className="finance-bar-column">
                      <span
                        className="finance-bar expense-bar"
                        style={{
                          height: `${(month.expense / chartMaximum) * 100}%`,
                        }}
                        title={`Despesas: ${formatCurrency(month.expense)}`}
                      />
                    </div>
                  </div>

                  <span className="finance-bar-label">
                    {month.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="finance-chart-scale">
              <span>
                Maior valor no período: {formatCurrency(chartMaximum)}
              </span>
            </div>
          </article>

          <article className="finance-chart-card finance-expenses-chart">
            <div className="finance-chart-heading">
              <div>
                <h3>Despesas por categoria</h3>

                <p>
                  Distribuição das saídas pagas.
                </p>
              </div>
            </div>

            {expenseCategories.length > 0 ? (
              <>
                <div className="finance-donut-area">
                  <div
                    className="finance-donut"
                    style={{
                      background: donutBackground,
                    }}
                    role="img"
                    aria-label={`Total de despesas: ${formatCurrency(totalCategorizedExpenses)}`}
                  >
                    <div className="finance-donut-center">
                      <span>Total de despesas</span>

                      <strong>
                        {formatShortCurrency(totalCategorizedExpenses)}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="finance-category-list">
                  {donutSegments.map((category) => (
                    <div
                      className={`finance-category-item ${
                        category.isMaterials
                          ? 'category-materials'
                          : category.isFixed
                            ? 'category-fixed'
                            : ''
                      }`}
                      key={category.name}
                      title={`${category.name}: ${formatCurrency(category.value)} (${category.percentage.toFixed(1)}%)`}
                    >
                      <span
                        className={`category-color ${
                          category.isMaterials
                            ? 'category-color-materials'
                            : category.isFixed
                              ? 'category-color-fixed'
                              : ''
                        }`}
                        style={{
                          background: category.color,
                        }}
                      />

                      <span className="category-name">
                        {category.name}
                      </span>

                      <span className="category-value">
                        {formatCurrency(category.value)}
                      </span>

                      <strong>
                        {category.percentage.toFixed(1)}%
                      </strong>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="finance-chart-empty">
                <span>◌</span>

                <strong>Sem despesas registradas</strong>

                <p>
                  As categorias aparecerão aqui quando houver saídas pagas.
                </p>
              </div>
            )}
          </article>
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

              {periodLabel}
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
                        `${transaction.date}T12:00:00`,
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

                        <strong>
                          Nenhuma movimentação encontrada
                        </strong>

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

function monthlyIncomeFromServices(serviceTransactions) {
  return serviceTransactions.reduce(
    (total, transaction) =>
      total + Number(transaction.amount || 0),
    0,
  )
}

export default Financeiro