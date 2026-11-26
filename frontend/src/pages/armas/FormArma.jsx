import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { armasApi } from '../../services/api.js'
import { RARIDADES, TIPOS_ARMA } from '../../utils/formatos.js'
import Alerta from '../../components/Alerta.jsx'
import Campo from '../../components/Campo.jsx'

const ARMA_VAZIA = {
  nome: '',
  tipo: '',
  dano: '',
  raridade: 'Comum',
  preco: '',
  quantidade: ''
}

// Formulário de arma.
//  - /armas/nova        -> cadastro (POST /armas)
//  - /armas/:id/editar  -> alteração: busca a arma (GET /armas/:id), preenche e envia PUT
export default function FormArma() {
  const { id } = useParams()
  const editando = Boolean(id)
  const navigate = useNavigate()

  const [arma, setArma] = useState(ARMA_VAZIA)
  const [erros, setErros] = useState({})
  const [erroGeral, setErroGeral] = useState('')
  const [carregando, setCarregando] = useState(editando)
  const [salvando, setSalvando] = useState(false)

  // Modo edição: recupera os dados atuais do registro
  useEffect(() => {
    if (!editando) return
    armasApi
      .buscar(id)
      .then((dados) =>
        setArma({
          nome: dados.nome ?? '',
          tipo: dados.tipo ?? '',
          dano: dados.dano ?? '',
          raridade: dados.raridade ?? 'Comum',
          preco: dados.preco ?? '',
          quantidade: dados.quantidade ?? ''
        })
      )
      .catch((erro) => setErroGeral(erro.message))
      .finally(() => setCarregando(false))
  }, [id, editando])

  function alterarCampo(evento) {
    const { name, value } = evento.target
    setArma({ ...arma, [name]: value })
    setErros({ ...erros, [name]: undefined })
  }

  function validar() {
    const novosErros = {}
    if (!arma.nome.trim()) novosErros.nome = 'Informe o nome da arma.'
    if (!arma.tipo.trim()) novosErros.tipo = 'Informe o tipo.'
    if (!arma.raridade) novosErros.raridade = 'Escolha a raridade.'
    if (arma.preco === '' || Number(arma.preco) < 0) novosErros.preco = 'Informe um preço válido (≥ 0).'
    if (
      arma.quantidade === '' ||
      Number(arma.quantidade) < 0 ||
      !Number.isInteger(Number(arma.quantidade))
    ) {
      novosErros.quantidade = 'Informe uma quantidade inteira (≥ 0).'
    }
    setErros(novosErros)
    return Object.keys(novosErros).length === 0
  }

  async function enviar(evento) {
    evento.preventDefault()
    setErroGeral('')
    if (!validar()) return

    // Objeto no mesmo formato da entidade Arma do backend
    const dados = {
      nome: arma.nome.trim(),
      tipo: arma.tipo.trim(),
      dano: arma.dano.trim() || null,
      raridade: arma.raridade,
      preco: Number(arma.preco),
      quantidade: Number(arma.quantidade)
    }

    setSalvando(true)
    try {
      if (editando) {
        await armasApi.atualizar(id, dados)
        navigate('/armas', { state: { mensagem: `Arma "${dados.nome}" atualizada com sucesso!` } })
      } else {
        const criada = await armasApi.criar(dados)
        navigate('/armas', {
          state: { mensagem: `Arma "${criada.nome}" cadastrada com sucesso! (ID #${criada.id})` }
        })
      }
    } catch (erro) {
      setErroGeral(erro.message)
      setSalvando(false)
    }
  }

  if (carregando) return <p className="carregando">Carregando arma...</p>

  return (
    <section className="form-pagina">
      <div className="pagina-cabecalho">
        <div>
          <Link to="/armas" className="voltar">← Voltar para armas</Link>
          <h1>{editando ? `Editar arma #${id}` : 'Nova arma'}</h1>
          <p className="subtitulo">
            {editando ? 'Altere os dados e salve.' : 'Preencha os dados da nova arma.'}
          </p>
        </div>
      </div>

      <Alerta mensagem={erroGeral} tipo="erro" aoFechar={() => setErroGeral('')} />

      <form className="formulario" onSubmit={enviar} noValidate>
        <div className="grade">
          <Campo rotulo="Nome *" erro={erros.nome} largo>
            <input name="nome" value={arma.nome} onChange={alterarCampo} maxLength={100}
              placeholder="Ex.: Lâmina do Dragão Vermelho" />
          </Campo>

          <Campo rotulo="Tipo *" erro={erros.tipo}>
            <input name="tipo" value={arma.tipo} onChange={alterarCampo} maxLength={50}
              list="tipos-arma" placeholder="Ex.: Espada" />
            <datalist id="tipos-arma">
              {TIPOS_ARMA.map((tipo) => <option key={tipo} value={tipo} />)}
            </datalist>
          </Campo>

          <Campo rotulo="Dano" dica="Notação de dados, ex.: 1d8+2">
            <input name="dano" value={arma.dano} onChange={alterarCampo} maxLength={20}
              placeholder="1d8" />
          </Campo>

          <Campo rotulo="Raridade *" erro={erros.raridade}>
            <select name="raridade" value={arma.raridade} onChange={alterarCampo}>
              {RARIDADES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </Campo>

          <Campo rotulo="Preço (PO) *" erro={erros.preco}>
            <input name="preco" type="number" min="0" step="0.01" value={arma.preco}
              onChange={alterarCampo} placeholder="0,00" />
          </Campo>

          <Campo rotulo="Quantidade *" erro={erros.quantidade}>
            <input name="quantidade" type="number" min="0" step="1" value={arma.quantidade}
              onChange={alterarCampo} placeholder="0" />
          </Campo>
        </div>

        <div className="form-acoes">
          <Link to="/armas" className="botao botao-secundario">Cancelar</Link>
          <button type="submit" className="botao" disabled={salvando}>
            {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Cadastrar arma'}
          </button>
        </div>
      </form>
    </section>
  )
}

