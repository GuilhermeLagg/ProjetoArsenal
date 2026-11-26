// Camada de comunicação com o backend (API REST do Spring Boot).
// Todas as páginas usam estas funções — nenhuma acessa o banco diretamente.

const BASE = '/api'

const MENSAGENS_PADRAO = {
  400: 'Dados inválidos. Confira os campos e tente novamente.',
  404: 'Registro não encontrado.',
  500: 'Erro interno no servidor.'
}

async function requisicao(caminho, opcoes = {}) {
  let resposta

  try {
    resposta = await fetch(BASE + caminho, {
      headers: { 'Content-Type': 'application/json' },
      ...opcoes
    })
  } catch {
    throw new Error('Não foi possível conectar ao servidor. O backend está rodando?')
  }

  if (!resposta.ok) {
    let mensagem = MENSAGENS_PADRAO[resposta.status] || `Erro ${resposta.status}`

    try {
      const corpo = await resposta.json()
      if (corpo && corpo.message) mensagem = corpo.message
    } catch {
      // Sem corpo JSON: quando o backend está desligado, o proxy do Vite devolve 500/502 vazio
      if (resposta.status >= 500) {
        mensagem = 'Não foi possível conectar ao servidor. O backend está rodando?'
      }
    }

    throw new Error(mensagem)
  }

  // DELETE devolve 204 (sem conteúdo)
  if (resposta.status === 204) return null

  return resposta.json()
}

// ---------- ARMAS ----------
export const armasApi = {
  listar: () => requisicao('/armas'),
  buscar: (id) => requisicao(`/armas/${id}`),
  criar: (arma) => requisicao('/armas', { method: 'POST', body: JSON.stringify(arma) }),
  atualizar: (id, arma) =>
    requisicao(`/armas/${id}`, { method: 'PUT', body: JSON.stringify(arma) }),
  excluir: (id) => requisicao(`/armas/${id}`, { method: 'DELETE' })
}

// ---------- ITENS MÁGICOS ----------
export const itensApi = {
  listar: () => requisicao('/itens-magicos'),
  buscar: (id) => requisicao(`/itens-magicos/${id}`),
  criar: (item) =>
    requisicao('/itens-magicos', { method: 'POST', body: JSON.stringify(item) }),
  atualizar: (id, item) =>
    requisicao(`/itens-magicos/${id}`, { method: 'PUT', body: JSON.stringify(item) }),
  excluir: (id) => requisicao(`/itens-magicos/${id}`, { method: 'DELETE' })
}
