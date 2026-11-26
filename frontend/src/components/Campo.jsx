// Padroniza rótulo + campo + mensagem de erro/dica nos formulários
export default function Campo({ rotulo, erro, dica, largo, children }) {
  return (
    <label className={`campo ${largo ? 'campo-largo' : ''} ${erro ? 'campo-com-erro' : ''}`}>
      <span className="campo-rotulo">{rotulo}</span>
      {children}
      {erro ? (
        <span className="campo-erro">{erro}</span>
      ) : (
        dica && <span className="campo-dica">{dica}</span>
      )}
    </label>
  )
}
