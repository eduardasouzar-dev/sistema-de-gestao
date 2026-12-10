
import { useState } from 'react'
import DashboardLayout from '../layouts/DashboardLayout'
import { useServices } from '../context/ServicesContext'
import './Servicos.css'

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

function formatDuration(minutes) {
  if (minutes < 60) {
    return `${minutes} minutos`
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (remainingMinutes === 0) {
    return hours === 1 ? '1 hora' : `${hours} horas`
  }

  return `${hours}h ${remainingMinutes}min`
}

function Servicos() {
  const [search, setSearch] = useState('')
  const { services } = useServices()

  const searchText = normalizeText(search)

  const filteredServices = services.filter((service) => {
    if (!searchText) return true

    return (
      normalizeText(service.name).includes(searchText) ||
      normalizeText(service.category).includes(searchText)
    )
  })

  return (
    <DashboardLayout>
      <section className="services-page">
        <header className="services-heading">
          <div>
            <span className="section-eyebrow">CATÁLOGO DO ESTÚDIO</span>

            <h2>Gestão de serviços</h2>

            <p>
              Organize os procedimentos, valores e tempos de atendimento do
              estúdio.
            </p>
          </div>
        </header>

        <section className="services-list-section">
          <div className="services-list-heading">
            <div className="services-list-title">
              <h3>Lista de serviços</h3>

              <span>
                Consulte os procedimentos oferecidos.
              </span>
            </div>

            <div className="services-search">
              <span aria-hidden="true">⌕</span>

              <input
                type="search"
                placeholder="Buscar serviço ou categoria..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Buscar serviço ou categoria"
              />

              {search && (
                <button
                  type="button"
                  className="services-search-clear"
                  onClick={() => setSearch('')}
                  aria-label="Limpar pesquisa"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          <div className="services-table-wrapper">
            <table className="services-table">
              <thead>
                <tr>
                  <th>SERVIÇO</th>
                  <th>CATEGORIA</th>
                  <th>DURAÇÃO</th>
                  <th>VALOR</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {filteredServices.map((service) => (
                  <tr key={service.id}>
                    <td className="service-name">{service.name}</td>

                    <td>{service.category}</td>

                    <td>{formatDuration(service.duration)}</td>

                    <td className="service-price">
                      {formatCurrency(service.price)}
                    </td>

                    <td>
                      <span className="service-status">
                        {service.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredServices.length === 0 && (
                  <tr>
                    <td colSpan="5" className="services-empty">
                      <div className="services-empty-content">
                        <span className="services-empty-icon">⌕</span>

                        <strong>Nenhum serviço encontrado</strong>

                        <span>
                          Tente buscar por outro nome ou categoria.
                        </span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="services-list-footer">
            <span>
              Exibindo <strong>{filteredServices.length}</strong> de{' '}
              <strong>{services.length}</strong> serviços
            </span>
          </div>
        </section>
      </section>
    </DashboardLayout>
  )
}

export default Servicos
