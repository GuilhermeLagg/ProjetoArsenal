import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { armasApi, itensApi } from '../services/api.js'

// Página inicial: acesso a todas as funcionalidades + resumo do que tem no banco.
export default function Home() {
  const [totais, setTotais] = useState({ armas: null, itens: null })
  const [erro, setErro] = useState('')

  useEffect(() => {
    Promise.all([armasApi.listar(), itensApi.listar()])
      .then(([armas, itens]) => setTotais({ armas: armas.length, itens: itens.length }))
      .catch((e) => setErro(e.message))
  }, [])

  return (
    <>
      <section className="hero">
        <p className="hero-sobretitulo">Bem-vindo, aventureiro</p>
        <h1>Arsenal</h1>
        <p className="hero-texto">
          Gerencie o estoque da loja: cadastre armas, encante-as com itens mágicos e mantenha
          tudo organizado.
        </p>
        {erro && <p className="hero-erro">⚠ {erro}</p>}
      </section>

      <section className="cartoes">
        <article className="cartao">
          <div className="cartao-icone">🗡️</div>
          <h2>Armas</h2>
          <p className="cartao-numero">{totais.armas ?? '—'}</p>
          <p className="cartao-legenda">armas cadastradas</p>
          <div className="cartao-acoes">
            <Link to="/armas" className="botao botao-secundario">Ver armas</Link>
            <Link to="/armas/nova" className="botao">+ Nova arma</Link>
          </div>
        </article>

        <article className="cartao">
          <div className="cartao-icone">🔮</div>
          <h2>Itens Mágicos</h2>
          <p className="cartao-numero">{totais.itens ?? '—'}</p>
          <p className="cartao-legenda">itens cadastrados</p>
          <div className="cartao-acoes">
            <Link to="/itens" className="botao botao-secundario">Ver itens</Link>
            <Link to="/itens/novo" className="botao">+ Novo item</Link>
          </div>
        </article>
      </section>
    </>
  )
}
