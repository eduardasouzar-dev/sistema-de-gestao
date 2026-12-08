
import { useState } from 'react'
import DashboardLayout from '../layouts/DashboardLayout'
import './Clientes.css'

const initialClients = [
  {
    id: 1,
    name: 'Mariana Oliveira',
    phone: '(51) 99999-1234',
    email: 'mariana@email.com',
    since: 'Março de 2026',
    status: 'Ativa',
  },
  {
    id: 2,
    name: 'Camila Costa',
    phone: '(51) 98888-5678',
    email: 'camila@email.com',
    since: 'Abril de 2026',
    status: 'Ativa',
  },
  {
    id: 3,
    name: 'Juliana Lima',
    phone: '(51) 97777-9012',
    email: 'juliana@email.com',
    since: 'Maio de 2026',
    status: 'Ativa',
  },
]

const emptyForm = {
  name: '',
  phone: '',
  email: '',
  observations: '',
}

function Clientes() {
  const [clients, setClients] = useState(initialClients)
  const [search, setSearch] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formData, setFormData] = useState(emptyForm)

  const filteredClients = clients.filter((client) =>
    client.name.toLowerCase().includes(search.toLowerCase())
  )

  function handleInputChange(event) {
    const { name, value } = event.target

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const newClient = {
      id: Date.now(),
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      observations: formData.observations.trim(),
      since: new Intl.DateTimeFormat('pt-BR', {
        month: 'long',
        year: 'numeric',
      }).format(new Date()),
      status: 'Ativa',
    }

    setClients((currentClients) => [...currentClients, newClient])
    setFormData(emptyForm)
    setIsFormOpen(false)
  }

  function handleCloseForm() {
    setFormData(emptyForm)
    setIsFormOpen(false)
  }

  return (
    <DashboardLayout>
      <section className="clients-page">
        <div className="clients-heading">
          <div>
            <span className="section-eyebrow">RELACIONAMENTO</span>
            <h2>Clientes</h2>
            <p>
              Gerencie os cadastros e acompanhe o relacionamento com suas clientes.
            </p>
          </div>

          <button
            type="button"
            className="clients-new-button"
            onClick={() => setIsFormOpen(true)}
          >
            + Nova cliente
          </button>
        </div>

        <section className="clients-overview">
          <div className="clients-overview-info">
            <span>Total de clientes cadastradas</span>
            <strong>{clients.length.toString().padStart(2, '0')}</strong>
            <p>Pessoas registradas no sistema</p>
          </div>

          <div className="clients-overview-icon">♙</div>
        </section>

        <section className="clients-list-section">
          <div className="clients-list-heading">
            <div>
              <h3>Lista de clientes</h3>
              <span>Consulte os cadastros do seu estúdio.</span>
            </div>

            <div className="clients-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Buscar cliente..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="clients-table-wrapper">
            <table className="clients-table">
              <thead>
                <tr>
                  <th>CLIENTE</th>
                  <th>TELEFONE</th>
                  <th>E-MAIL</th>
                  <th>CLIENTE DESDE</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client.id}>
                    <td className="client-name">{client.name}</td>
                    <td>{client.phone}</td>
                    <td>{client.email || '—'}</td>
                    <td>{client.since}</td>
                    <td>
                      <span className="client-status">{client.status}</span>
                    </td>
                  </tr>
                ))}

                {filteredClients.length === 0 && (
                  <tr>
                    <td colSpan="5" className="clients-empty">
                      Nenhuma cliente encontrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>

      {isFormOpen && (
        <div className="client-modal-overlay">
          <section
            className="client-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="client-modal-title"
          >
            <div className="client-modal-heading">
              <div>
                <span className="section-eyebrow">NOVO CADASTRO</span>
                <h3 id="client-modal-title">Nova cliente</h3>
                <p>Preencha as informações para adicionar uma cliente.</p>
              </div>

              <button
                type="button"
                className="client-modal-close"
                onClick={handleCloseForm}
                aria-label="Fechar formulário"
              >
                ×
              </button>
            </div>

            <form className="client-form" onSubmit={handleSubmit}>
              <label>
                Nome completo *
                <input
                  type="text"
                  name="name"
                  placeholder="Digite o nome da cliente"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </label>

              <label>
                Telefone *
                <input
                  type="tel"
                  name="phone"
                  placeholder="(00) 00000-0000"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                />
              </label>

              <label>
                E-mail
                <input
                  type="email"
                  name="email"
                  placeholder="cliente@email.com"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </label>

              <label>
                Observações
                <textarea
                  name="observations"
                  placeholder="Informações adicionais sobre a cliente..."
                  rows="3"
                  value={formData.observations}
                  onChange={handleInputChange}
                />
              </label>

              <div className="client-form-actions">
                <button
                  type="button"
                  className="client-cancel-button"
                  onClick={handleCloseForm}
                >
                  Cancelar
                </button>

                <button type="submit" className="client-save-button">
                  Salvar cliente
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </DashboardLayout>
  )
}

export default Clientes
