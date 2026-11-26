import { useEffect } from 'react'

// Mensagem de resultado das operações (sucesso ou erro).
// Some sozinha depois de alguns segundos quando é de sucesso.
export default function Alerta({ mensagem, tipo = 'sucesso', aoFechar }) {
  useEffect(() => {
    if (!mensagem || tipo !== 'sucesso' || !aoFechar) return
    const temporizador = setTimeout(aoFechar, 4000)
    return () => clearTimeout(temporizador)
  }, [mensagem, tipo, aoFechar])

  if (!mensagem) return null

  return (
    <div className={`alerta alerta-${tipo}`} role="alert">
      <span>{tipo === 'sucesso' ? '✔' : '✖'}</span>
      <p>{mensagem}</p>
      {aoFechar && (
        <button type="button" className="alerta-fechar" onClick={aoFechar} aria-label="Fechar">
          ×
        </button>
      )}
    </div>
  )
}
