import { Routes, Route } from 'react-router'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import ListaArmas from './pages/armas/ListaArmas.jsx'
import FormArma from './pages/armas/FormArma.jsx'
import ListaItens from './pages/itens/ListaItens.jsx'
import FormItem from './pages/itens/FormItem.jsx'
import NaoEncontrada from './pages/NaoEncontrada.jsx'

// Mapa de rotas da aplicação.
// O mesmo formulário serve para cadastrar (/nova) e alterar (/:id/editar).
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />

        <Route path="/armas" element={<ListaArmas />} />
        <Route path="/armas/nova" element={<FormArma />} />
        <Route path="/armas/:id/editar" element={<FormArma />} />

        <Route path="/itens" element={<ListaItens />} />
        <Route path="/itens/novo" element={<FormItem />} />
        <Route path="/itens/:id/editar" element={<FormItem />} />

        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  )
}
