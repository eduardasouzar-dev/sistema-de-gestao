
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Dashboard from './pages/Dashboard'
import Agenda from './pages/Agenda'
import Clientes from './pages/Clientes'
import Servicos from './pages/Servicos'
import Financeiro from './pages/Financeiro'

import { AppointmentsProvider } from './context/AppointmentsContext'
import { FinanceProvider } from './context/FinanceContext'

function App() {
  return (
    <AppointmentsProvider>
      <FinanceProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/agenda" element={<Agenda />} />
            <Route path="/clientes" element={<Clientes />} />
            <Route path="/servicos" element={<Servicos />} />
            <Route path="/financeiro" element={<Financeiro />} />
          </Routes>
        </BrowserRouter>
      </FinanceProvider>
    </AppointmentsProvider>
  )
}

export default App
