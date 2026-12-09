
import { useState } from 'react'
import DashboardLayout from '../layouts/DashboardLayout'
import './Servicos.css'

const services = [
  {
    id: 1,
    name: 'Manicure',
    category: 'Unhas',
    duration: '1 hora',
    price: 'R$ 45,00',
    status: 'Ativo',
  },
  {
    id: 2,
    name: 'Pedicure',
    category: 'Unhas',
    duration: '1 hora',
    price: 'R$ 50,00',
    status: 'Ativo',
  },
  {
    id: 3,
    name: 'Design de sobrancelhas',
    category: 'Sobrancelhas',
    duration: '30 minutos',
    price: 'R$ 40,00',
    status: 'Ativo',
  },
  {
    id: 4,
    name: 'Escova',
    category: 'Cabelos',
    duration: '1 hora',
    price: 'R$ 65,00',
    status: 'Ativo',
  },
  {
    id: 5,
    name: 'Hidratação capilar',
    category: 'Cabelos',
    duration: '1 hora e 30 minutos',
    price: 'R$ 90,00',
    status: 'Ativo',
  },
]

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function Servicos() {
  const [search, setSearch] = useState('')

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

                    <td>{service.duration}</td>

                    <td className="service-price">{service.price}</td>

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
