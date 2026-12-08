// Cobrinha — versão tranquila ("cozy"): não existem paredes; ao sair por um lado,
// ela volta pelo outro. Só perde se esbarrar no próprio corpo. Controles: setas ou W A S D.
import { useEffect, useRef, useState } from 'react'

const N = 16 // casas por lado do tabuleiro
const C = 22 // tamanho de cada casa, em pixels
const DIRS = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] }

export default function Cobrinha({ onVoltar }) {
  const canvasRef = useRef(null)
  const [pontos, setPontos] = useState(0)
  const [fim, setFim] = useState(false)
  const [rodada, setRodada] = useState(0) // aumentar este número reinicia o jogo

  useEffect(() => {
    setPontos(0)
    setFim(false)
    const ctx = canvasRef.current.getContext('2d')
    // O estado do jogo fica em variáveis comuns: muda ~8x por segundo e é desenhado
    // direto no canvas, sem precisar redesenhar o React a cada passo.
    const cobra = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }] // [0] é a cabeça
    let dir = [1, 0]
    let prox = dir // direção pedida pelo teclado, aplicada no próximo passo
    const novaFruta = () => {
      let f
      do { f = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) } }
      while (cobra.some((s) => s.x === f.x && s.y === f.y))
      return f
    }
    let fruta = novaFruta()

    const desenhar = () => {
      ctx.clearRect(0, 0, N * C, N * C)
      ctx.fillStyle = '#F2A07B' // fruta cor de pêssego
      ctx.beginPath()
      ctx.arc(fruta.x * C + C / 2, fruta.y * C + C / 2, C * 0.36, 0, Math.PI * 2)
      ctx.fill()
      cobra.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? '#7FB38A' : '#A8D0AE' // cabeça um pouco mais escura
        ctx.beginPath()
        ctx.roundRect(s.x * C + 1, s.y * C + 1, C - 2, C - 2, 7)
        ctx.fill()
      })
    }

    const passo = () => {
      dir = prox
      const cab = { x: (cobra[0].x + dir[0] + N) % N, y: (cobra[0].y + dir[1] + N) % N } // % faz dar a volta
      if (cobra.some((s) => s.x === cab.x && s.y === cab.y)) {
        clearInterval(id)
        setFim(true)
        return
      }
      cobra.unshift(cab) // cresce na frente...
      if (cab.x === fruta.x && cab.y === fruta.y) {
        setPontos((p) => p + 1) // ...e, se comeu, mantém o rabo (ficou maior)
        fruta = novaFruta()
      } else {
        cobra.pop() // se não comeu, tira o rabo (continua do mesmo tamanho)
      }
      desenhar()
    }

    const aoTecla = (e) => {
      const d = DIRS[e.key.toLowerCase()]
      if (!d) return
      e.preventDefault()
      if (d[0] === -dir[0] && d[1] === -dir[1]) return // não pode voltar para trás
      prox = d
    }

    desenhar()
    const id = setInterval(passo, 130)
    window.addEventListener('keydown', aoTecla)
    return () => { clearInterval(id); window.removeEventListener('keydown', aoTecla) }
  }, [rodada])

  return (
    <div className="jogo entrada">
      <div className="jogo-barra">
        <button className="vidro btn-vidro" onClick={onVoltar}>Voltar</button>
        <span className="jogo-pontos">Frutinhas: {pontos}</span>
      </div>
      <div className="tabuleiro" style={{ width: N * C, height: N * C }}>
        <canvas ref={canvasRef} width={N * C} height={N * C} />
        {fim && (
          <div className="fim">
            <div>Fim de jogo · {pontos} frutinhas</div>
            <button className="btn-principal" onClick={() => setRodada((r) => r + 1)}>Jogar de novo</button>
          </div>
        )}
      </div>
      <div className="dica">Use as setas do teclado ou W A S D.</div>
    </div>
  )
}
