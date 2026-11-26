import { Link } from 'react-router'

export default function NaoEncontrada() {
  return (
    <section className="vazio">
      <h1>404</h1>
      <p>Essa página se perdeu na masmorra.</p>
      <Link to="/" className="botao">Voltar ao início</Link>
    </section>
  )
}
