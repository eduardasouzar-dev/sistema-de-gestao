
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

function Servicos() {
  const [search, setSearch] = useState('')

  const filteredServices = services.filter((service) =>
    service.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <DashboardLayout>
      <section className="services-page">
        <div className="services-heading">
          <div>
            <span className="section-eyebrow">CATÁLOGO DO ESTÚDIO</span>
            <h2>Serviços</h2>
            <p>
              Organize os procedimentos, valores e tempos de atendimento do estúdio.
            </p>
          </div>
        </div>

        <section className="services-list-section">
          <div className="services-list-heading">
            <div>
              <h3>Lista de serviços</h3>
              <span>Consulte os procedimentos oferecidos.</span>
            </div>

            <div className="services-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Buscar serviço..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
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
                      <span className="service-status">{service.status}</span>
                    </td>
                  </tr>
                ))}

                {filteredServices.length === 0 && (
                  <tr>
                    <td colSpan="5" className="services-empty">
                      Nenhum serviço encontrado.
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

export default Servicos
