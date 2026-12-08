// Aba "Sobre": informações do app e de quem criou. Os textos ficam em lib/info.js.
// Os links usam target="_blank": o processo main (setWindowOpenHandler) os abre no
// navegador do computador, e não dentro do app.
import { INFO } from '../lib/info'

export default function SobreView() {
  return (
    <div className="entrada sobre">
      <div className="sobre-nome">{INFO.nome}</div>
      <div className="dica">{INFO.descricao}</div>
      <span className="sobre-versao">Versão {INFO.versao}</span>

      {/* Reaproveitamos as classes do cartão de tempo do timer: uma lista de linhas "rótulo ... valor" */}
      <div className="cartao-tempo sobre-lista">
        <div className="linha-tempo">
          <span>Criado por</span>
          <span>{INFO.autor}</span>
        </div>
        <div className="linha-tempo">
          <span>GitHub</span>
          <a href={INFO.githubUrl} target="_blank" rel="noreferrer">@{INFO.github}</a>
        </div>
        <div className="linha-tempo">
          <span>LinkedIn</span>
          <a href={INFO.linkedinUrl} target="_blank" rel="noreferrer">{INFO.autor}</a>
        </div>
        <div className="linha-tempo">
          <span>Feito com</span>
          <span>{INFO.tecnologias}</span>
        </div>
      </div>
    </div>
  )
}
