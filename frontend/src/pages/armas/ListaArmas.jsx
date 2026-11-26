import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { armasApi } from '../../services/api.js'
import { formatarPreco } from '../../utils/formatos.js'
import Alerta from '../../components/Alerta.jsx'
import Raridade from '../../components/Raridade.jsx'
import ConfirmarExclusao from '../../components/ConfirmarExclusao.jsx'

// Listagem de armas: GET /armas, com opções de editar (PUT) e excluir (DELETE).
export default function ListaArmas() {
  const location = useLocation()
  const navigate = useNavigate()

  const [armas, setArmas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [busca, setBusca] = useState('')
  const [paraExcluir, setParaExcluir] = useState(null)
  const [excluindo, setExcluindo] = useState(false)

  // Mensagem vinda do formulário (ex.: "Arma cadastrada com sucesso!")
  const [alerta, setAlerta] = useState(
    location.state?.mensagem ? { tipo: 'sucesso', texto: location.state.mensagem } : null
  )
  const fecharAlerta = useCallback(() => setAlerta(null), [])

  useEffect(() => {
    // limpa a mensagem do histórico para não reaparecer ao recarregar
    if (location.state?.mensagem) navigate(location.pathname, { replace: true })

    armasApi
      .listar()
      .then(setArmas)
      .catch((erro) => setAlerta({ tipo: 'erro', texto: erro.message }))
      .finally(() => setCarregando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function confirmarExclusao() {
    setExcluindo(true)
    try {
      await armasApi.excluir(paraExcluir.id)
      setArmas(armas.filter((arma) => arma.id !== paraExcluir.id))
      setAlerta({ tipo: 'sucesso', texto: `Arma "${paraExcluir.nome}" excluída com sucesso!` })
    } catch (erro) {
      setAlerta({ tipo: 'erro', texto: erro.message })
    } finally {
      setExcluindo(false)
      setParaExcluir(null)
    }
  }

  const termo = busca.trim().toLowerCase()
  const armasFiltradas = armas.filter(
    (arma) =>
      arma.nome.toLowerCase().includes(termo) ||
      arma.tipo.toLowerCase().includes(termo) ||
      arma.raridade.toLowerCase().includes(termo)
  )

  return (
    <section>
      <div className="pagina-cabecalho">
        <div>
          <h1>Armas</h1>
          <p className="subtitulo">Todas as armas disponíveis no estoque da loja.</p>
        </div>
        <Link to="/armas/nova" className="botao">+ Nova arma</Link>
      </div>

      <Alerta mensagem={alerta?.texto} tipo={alerta?.tipo} aoFechar={fecharAlerta} />

      <div className="barra-ferramentas">
        <input
          type="search"
          className="campo-busca"
          placeholder="Buscar por nome, tipo ou raridade..."
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
        />
        <span className="contador">
          {armasFiltradas.length} de {armas.length}
        </span>
      </div>

      {carregando ? (
        <p className="carregando">Carregando armas...</p>
      ) : armasFiltradas.length === 0 ? (
        <div className="vazio">
          <p>{armas.length === 0 ? 'Nenhuma arma cadastrada ainda.' : 'Nenhuma arma encontrada.'}</p>
        </div>
      ) : (
        <div className="tabela-container">
          <table className="tabela">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Tipo</th>
                <th>Dano</th>
                <th>Raridade</th>
                <th className="direita">Preço</th>
                <th className="direita">Qtd.</th>
                <th className="direita">Ações</th>
              </tr>
            </thead>
            <tbody>
              {armasFiltradas.map((arma) => (
                <tr key={arma.id}>
                  <td className="id">#{arma.id}</td>
                  <td className="destaque">{arma.nome}</td>
                  <td>{arma.tipo}</td>
                  <td><code>{arma.dano || '—'}</code></td>
                  <td><Raridade valor={arma.raridade} /></td>
                  <td className="direita">{formatarPreco(arma.preco)}</td>
                  <td className={`direita ${Number(arma.quantidade) === 0 ? 'esgotado' : ''}`}>
                    {Number(arma.quantidade)}
                  </td>
                  <td className="direita acoes">
                    <Link to={`/armas/${arma.id}/editar`} className="botao botao-pequeno botao-secundario">
                      Editar
                    </Link>
                    <button
                      type="button"
                      className="botao botao-pequeno botao-perigo"
                      onClick={() => setParaExcluir(arma)}
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {paraExcluir && (
        <ConfirmarExclusao
          titulo="Excluir arma"
          excluindo={excluindo}
          aoConfirmar={confirmarExclusao}
          aoCancelar={() => setParaExcluir(null)}
        >
          <p>
            Tem certeza que deseja excluir <strong>{paraExcluir.nome}</strong> (#{paraExcluir.id})?
          </p>
          <p className="aviso">
            Itens mágicos vinculados a esta arma não serão apagados, apenas ficarão sem arma.
          </p>
        </ConfirmarExclusao>
      )}
    </section>
  )
}
