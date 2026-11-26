// Janela de confirmação antes de excluir um registro.
export default function ConfirmarExclusao({ titulo, children, aoConfirmar, aoCancelar, excluindo }) {
  return (
    <div className="modal-fundo" onClick={aoCancelar}>
      <div className="modal" onClick={(evento) => evento.stopPropagation()}>
        <h3>{titulo}</h3>
        <div className="modal-texto">{children}</div>

        <div className="modal-acoes">
          <button type="button" className="botao botao-secundario" onClick={aoCancelar}>
            Cancelar
          </button>
          <button
            type="button"
            className="botao botao-perigo"
            onClick={aoConfirmar}
            disabled={excluindo}
          >
            {excluindo ? 'Excluindo...' : 'Excluir'}
          </button>
        </div>
      </div>
    </div>
  )
}
