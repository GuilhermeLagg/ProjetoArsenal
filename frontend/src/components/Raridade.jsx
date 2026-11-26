import { classeRaridade } from '../utils/formatos.js'

// Etiqueta colorida da raridade (Comum, Raro, Lendário...)
export default function Raridade({ valor }) {
  return <span className={`raridade raridade-${classeRaridade(valor)}`}>{valor}</span>
}
