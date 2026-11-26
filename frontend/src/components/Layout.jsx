import { Link, NavLink, Outlet } from 'react-router'

// Estrutura comum a todas as páginas: cabeçalho com menu + conteúdo + rodapé.
// <Outlet /> é onde o React Router desenha a página da rota atual.
export default function Layout() {
  return (
    <div className="app">
      <header className="topo">
        <div className="topo-conteudo">
          <Link to="/" className="marca">
            <span className="marca-icone">⚔</span>
            <span>Arsenal</span>
          </Link>

          <nav className="menu">
            <NavLink to="/" end>Início</NavLink>
            <NavLink to="/armas">Armas</NavLink>
            <NavLink to="/itens">Itens Mágicos</NavLink>
          </nav>
        </div>
      </header>

      <main className="conteudo">
        <Outlet />
      </main>

      <footer className="rodape">
        Arsenal · Loja de RPG · React + Spring Boot + MySQL
      </footer>
    </div>
  )
}
