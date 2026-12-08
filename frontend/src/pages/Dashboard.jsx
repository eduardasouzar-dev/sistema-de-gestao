
import DashboardLayout from '../layouts/DashboardLayout'
import './Dashboard.css'

const indicators = [
  {
    label: 'Agendamentos de hoje',
    value: '08',
    detail: 'Atendimentos previstos',
  },
  {
    label: 'Clientes atendidas',
    value: '06',
    detail: 'No mês atual',
  },
  {
    label: 'Faturamento do mês',
    value: 'R$ 2.450,00',
    detail: 'Valor acumulado',
  },
]

function Dashboard() {
  return (
    <DashboardLayout>
      <section className="dashboard-welcome">
        <div>
          <span className="section-eyebrow">VISÃO GERAL</span>
          <h2>Seu estúdio, em harmonia.</h2>
          <p>Acompanhe os principais movimentos do seu negócio.</p>
        </div>
      </section>

      <section className="dashboard-indicators">
        {indicators.map((item) => (
          <article className="indicator-card" key={item.label}>
            <span className="indicator-label">{item.label}</span>
            <strong className="indicator-value">{item.value}</strong>
            <span className="indicator-detail">{item.detail}</span>
          </article>
        ))}
      </section>

      <section className="appointments-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">ACOMPANHAMENTO</span>
            <h2>Próximos atendimentos</h2>
          </div>

          <button type="button" className="text-button">
            Ver agenda
          </button>
        </div>

        <div className="appointments-empty">
          <span className="empty-icon">✧</span>
          <h3>Nenhum atendimento cadastrado</h3>
          <p>Quando houver agendamentos, eles aparecerão aqui.</p>
        </div>
      </section>
    </DashboardLayout>
  )
}

export default Dashboard
