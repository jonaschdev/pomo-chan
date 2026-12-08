// Aba Cozy: a "prateleira" de joguinhos leves e relaxantes.
// Para adicionar um jogo novo: crie o componente dele, coloque na lista JOGOS
// (com pronto: true) e adicione uma linha `if (jogo === 'id') return ...` abaixo.
import { useState } from 'react'
import Cobrinha from './Cobrinha'

const JOGOS = [
  { id: 'cobrinha', nome: 'Cobrinha', desc: 'Coma as frutinhas e cresça sem se enrolar.', pronto: true },
  { id: 'pontinhos', nome: 'Come-pontos', desc: 'Um labirinto de pontinhos para limpar com calma.', pronto: false },
  { id: 'quarto', nome: 'Arrumar o quarto', desc: 'Organize a estante, o sofá e a cama.', pronto: false }
]

export default function CozyView() {
  const [jogo, setJogo] = useState(null) // qual jogo está aberto (null = mostrando a lista)

  if (jogo === 'cobrinha') return <Cobrinha onVoltar={() => setJogo(null)} />

  return (
    <div className="entrada">
      <h1 className="h1">Cozy</h1>
      <div className="grade">
        {JOGOS.map((j) => (
          <button key={j.id} className="vidro cartao-jogo" disabled={!j.pronto} onClick={() => setJogo(j.id)}>
            <div className="jogo-nome">{j.nome}</div>
            <div className="jogo-desc">{j.desc}</div>
            <div className="jogo-tag">{j.pronto ? 'Jogar' : 'Em breve'}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
