import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { itensApi } from '../../services/api.js'
import { RARIDADES, formatarPreco } from '../../utils/formatos.js'
import Alerta from '../../components/Alerta.jsx'
import Raridade from '../../components/Raridade.jsx'
import ConfirmarExclusao from '../../components/ConfirmarExclusao.jsx'

// Listagem de itens mágicos: GET /itens-magicos, com editar (PUT) e excluir (DELETE).
// Cada item pode estar vinculado a uma arma (chave estrangeira arma_id).
export default function ListaItens() {
  const location = useLocation()
  const navigate = useNavigate()

  const [itens, setItens] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [busca, setBusca] = useState('')
  const [filtroRaridade, setFiltroRaridade] = useState('')
  const [paraExcluir, setParaExcluir] = useState(null)
  const [excluindo, setExcluindo] = useState(false)

  const [alerta, setAlerta] = useState(
    location.state?.mensagem ? { tipo: 'sucesso', texto: location.state.mensagem } : null
  )
  const fecharAlerta = useCallback(() => setAlerta(null), [])

  useEffect(() => {
    if (location.state?.mensagem) navigate(location.pathname, { replace: true })

    itensApi
      .listar()
      .then(setItens)
      .catch((erro) => setAlerta({ tipo: 'erro', texto: erro.message }))
      .finally(() => setCarregando(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function confirmarExclusao() {
    setExcluindo(true)
    try {
      await itensApi.excluir(paraExcluir.id)
      setItens(itens.filter((item) => item.id !== paraExcluir.id))
      setAlerta({ tipo: 'sucesso', texto: `Item "${paraExcluir.nome}" excluído com sucesso!` })
    } catch (erro) {
      setAlerta({ tipo: 'erro', texto: erro.message })
    } finally {
      setExcluindo(false)
      setParaExcluir(null)
    }
  }

  const termo = busca.trim().toLowerCase()
  const itensFiltrados = itens.filter((item) => {
    const bateTexto =
      item.nome.toLowerCase().includes(termo) ||
      item.efeito.toLowerCase().includes(termo) ||
      (item.arma?.nome || '').toLowerCase().includes(termo)
    const bateRaridade = !filtroRaridade || item.raridade === filtroRaridade
    return bateTexto && bateRaridade
  })

  return (
    <section>
      <div className="pagina-cabecalho">
        <div>
          <h1>Itens Mágicos</h1>
          <p className="subtitulo">Encantamentos, poções e artefatos — com ou sem arma vinculada.</p>
        </div>
        <Link to="/itens/novo" className="botao">+ Novo item</Link>
      </div>

      <Alerta mensagem={alerta?.texto} tipo={alerta?.tipo} aoFechar={fecharAlerta} />

      <div className="barra-ferramentas">
        <input
          type="search"
          className="campo-busca"
          placeholder="Buscar por nome, efeito ou arma..."
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
        />
        <select
          className="filtro"
          value={filtroRaridade}
          onChange={(evento) => setFiltroRaridade(evento.target.value)}
        >
          <option value="">Todas as raridades</option>
          {RARIDADES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <span className="contador">
          {itensFiltrados.length} de {itens.length}
        </span>
      </div>

      {carregando ? (
        <p className="carregando">Carregando itens...</p>
      ) : itensFiltrados.length === 0 ? (
        <div className="vazio">
          <p>{itens.length === 0 ? 'Nenhum item mágico cadastrado ainda.' : 'Nenhum item encontrado.'}</p>
        </div>
      ) : (
        <div className="tabela-container">
          <table className="tabela">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Efeito</th>
                <th>Raridade</th>
                <th className="direita">Preço</th>
                <th>Arma vinculada</th>
                <th className="direita">Ações</th>
              </tr>
            </thead>
            <tbody>
              {itensFiltrados.map((item) => (
                <tr key={item.id}>
                  <td className="id">#{item.id}</td>
                  <td className="destaque">{item.nome}</td>
                  <td className="efeito">{item.efeito}</td>
                  <td><Raridade valor={item.raridade} /></td>
                  <td className="direita">{formatarPreco(item.preco)}</td>
                  <td>
                    {item.arma ? (
                      <span className="vinculo">🗡️ {item.arma.nome}</span>
                    ) : (
                      <span className="sem-vinculo">Sem arma</span>
                    )}
                  </td>
                  <td className="direita acoes">
                    <Link to={`/itens/${item.id}/editar`} className="botao botao-pequeno botao-secundario">
                      Editar
                    </Link>
                    <button
                      type="button"
                      className="botao botao-pequeno botao-perigo"
                      onClick={() => setParaExcluir(item)}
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
          titulo="Excluir item mágico"
          excluindo={excluindo}
          aoConfirmar={confirmarExclusao}
          aoCancelar={() => setParaExcluir(null)}
        >
          <p>
            Tem certeza que deseja excluir <strong>{paraExcluir.nome}</strong> (#{paraExcluir.id})?
          </p>
        </ConfirmarExclusao>
      )}
    </section>
  )
}
