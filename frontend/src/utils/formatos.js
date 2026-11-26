// Raridades usadas no sistema (mesmos valores gravados no banco)
export const RARIDADES = ['Comum', 'Incomum', 'Raro', 'Muito Raro', 'Lendário']

// Sugestões para o campo "tipo" da arma
export const TIPOS_ARMA = [
  'Adaga', 'Arco', 'Besta', 'Cajado', 'Espada', 'Lança', 'Machado', 'Martelo'
]

// Preço em peças de ouro (PO), no formato brasileiro: 15.000,00 PO
export function formatarPreco(valor) {
  const numero = Number(valor ?? 0)
  return (
    numero.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) +
    ' PO'
  )
}

// Transforma "Muito Raro" em "muito-raro" para usar como classe CSS
export function classeRaridade(raridade) {
  return (raridade || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '-')
}
