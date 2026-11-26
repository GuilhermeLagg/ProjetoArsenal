import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { armasApi, itensApi } from '../../services/api.js'
import { RARIDADES } from '../../utils/formatos.js'
import Alerta from '../../components/Alerta.jsx'
import Campo from '../../components/Campo.jsx'

const ITEM_VAZIO = {
  nome: '',
  efeito: '',
  raridade: 'Comum',
  preco: '',
  armaId: ''
}

// Formulário de item mágico.
//  - /itens/novo        -> cadastro (POST /itens-magicos)
//  - /itens/:id/editar  -> alteração (GET /itens-magicos/:id + PUT)
// O campo "Arma vinculada" lista as armas já cadastradas (GET /armas),
// assim o usuário escolhe uma arma existente para o relacionamento.
export default function FormItem() {
  const { id } = useParams()
  const editando = Boolean(id)
  const navigate = useNavigate()

  const [item, setItem] = useState(ITEM_VAZIO)
  const [armas, setArmas] = useState([])
  const [erros, setErros] = useState({})
  const [erroGeral, setErroGeral] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    const buscas = [armasApi.listar()]
    if (editando) buscas.push(itensApi.buscar(id))

    Promise.all(buscas)
      .then(([listaArmas, dados]) => {
        setArmas(listaArmas)
        if (dados) {
          setItem({
            nome: dados.nome ?? '',
            efeito: dados.efeito ?? '',
            raridade: dados.raridade ?? 'Comum',
            preco: dados.preco ?? '',
            armaId: dados.arma ? String(dados.arma.id) : ''
          })
        }
      })
      .catch((erro) => setErroGeral(erro.message))
      .finally(() => setCarregando(false))
  }, [id, editando])

  function alterarCampo(evento) {
    const { name, value } = evento.target
    setItem({ ...item, [name]: value })
    setErros({ ...erros, [name]: undefined })
  }

  function validar() {
    const novosErros = {}
    if (!item.nome.trim()) novosErros.nome = 'Informe o nome do item.'
    if (!item.efeito.trim()) novosErros.efeito = 'Descreva o efeito.'
    if (!item.raridade) novosErros.raridade = 'Escolha a raridade.'
    if (item.preco === '' || Number(item.preco) < 0) novosErros.preco = 'Informe um preço válido (≥ 0).'
    setErros(novosErros)
    return Object.keys(novosErros).length === 0
  }

  async function enviar(evento) {
    evento.preventDefault()
    setErroGeral('')
    if (!validar()) return

    // O backend espera a arma como objeto { id } (ou null para "sem arma")
    const dados = {
      nome: item.nome.trim(),
      efeito: item.efeito.trim(),
      raridade: item.raridade,
      preco: Number(item.preco),
      arma: item.armaId ? { id: Number(item.armaId) } : null
    }

    setSalvando(true)
    try {
      if (editando) {
        await itensApi.atualizar(id, dados)
        navigate('/itens', { state: { mensagem: `Item "${dados.nome}" atualizado com sucesso!` } })
      } else {
        const criado = await itensApi.criar(dados)
        navigate('/itens', {
          state: { mensagem: `Item "${criado.nome}" cadastrado com sucesso! (ID #${criado.id})` }
        })
      }
    } catch (erro) {
      setErroGeral(erro.message)
      setSalvando(false)
    }
  }

  if (carregando) return <p className="carregando">Carregando...</p>

  return (
    <section className="form-pagina">
      <div className="pagina-cabecalho">
        <div>
          <Link to="/itens" className="voltar">← Voltar para itens mágicos</Link>
          <h1>{editando ? `Editar item #${id}` : 'Novo item mágico'}</h1>
          <p className="subtitulo">
            {editando ? 'Altere os dados e salve.' : 'Preencha os dados do novo item.'}
          </p>
        </div>
      </div>

      <Alerta mensagem={erroGeral} tipo="erro" aoFechar={() => setErroGeral('')} />

      <form className="formulario" onSubmit={enviar} noValidate>
        <div className="grade">
          <Campo rotulo="Nome *" erro={erros.nome} largo>
            <input name="nome" value={item.nome} onChange={alterarCampo} maxLength={100}
              placeholder="Ex.: Runa de Gelo" />
          </Campo>

          <Campo rotulo="Efeito *" erro={erros.efeito} dica={`${item.efeito.length}/255`} largo>
            <textarea name="efeito" value={item.efeito} onChange={alterarCampo} maxLength={255}
              rows={3} placeholder="Ex.: Causa +1d6 de dano de gelo" />
          </Campo>

          <Campo rotulo="Raridade *" erro={erros.raridade}>
            <select name="raridade" value={item.raridade} onChange={alterarCampo}>
              {RARIDADES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </Campo>

          <Campo rotulo="Preço (PO) *" erro={erros.preco}>
            <input name="preco" type="number" min="0" step="0.01" value={item.preco}
              onChange={alterarCampo} placeholder="0,00" />
          </Campo>

          <Campo rotulo="Arma vinculada" dica="Opcional — o item pode existir sem arma." largo>
            <select name="armaId" value={item.armaId} onChange={alterarCampo}>
              <option value="">Nenhuma (item solto)</option>
              {armas.map((arma) => (
                <option key={arma.id} value={arma.id}>
                  #{arma.id} · {arma.nome} ({arma.tipo})
                </option>
              ))}
            </select>
          </Campo>
        </div>

        <div className="form-acoes">
          <Link to="/itens" className="botao botao-secundario">Cancelar</Link>
          <button type="submit" className="botao" disabled={salvando}>
            {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar item'}
          </button>
        </div>
      </form>
    </section>
  )
}
