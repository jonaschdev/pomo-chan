// Anel de progresso — anima a 60 quadros por segundo SEM redesenhar o React.
//
// Se guardássemos o progresso num useState, o React redesenharia a tela 60 vezes por
// segundo. Em vez disso usamos uma "ref" (referência direta ao círculo do SVG) e
// mexemos no estilo dele dentro de um requestAnimationFrame: uma função do navegador
// que roda antes de cada quadro da tela, o que dá o movimento mais fluido possível.
//
// COR: nos últimos 25% do tempo, a variável CSS --calor vai de 0 a 1 e o CSS mistura
// a cor normal com o laranja (color-mix). O número do tempo usa a mesma variável.
import { useEffect, useRef } from 'react'

const R = 105 // raio do anel
const CIRC = 2 * Math.PI * R // comprimento do círculo
const INICIO_CALOR = 0.75 // a partir de 75% do tempo começa a esquentar

export default function Anel({ status, endsAt, restanteSalvo, duracaoMs }) {
  const progRef = useRef(null)

  useEffect(() => {
    const el = progRef.current
    const caixa = el.closest('.anel-caixa') // elemento que contém o anel e o número
    const desenhar = (progresso) => {
      const p = Math.min(1, Math.max(0, progresso))
      // dashoffset = quanto do círculo fica "escondido"; 0 = círculo completo
      el.style.strokeDashoffset = CIRC * (1 - p)
      caixa.style.setProperty('--calor', Math.min(1, Math.max(0, (p - INICIO_CALOR) / (1 - INICIO_CALOR))))
    }

    if (status === 'rodando') {
      el.style.transition = 'none' // o próprio loop já é suave, sem transição do CSS
      let id
      const quadro = () => {
        desenhar(1 - Math.max(0, endsAt - Date.now()) / duracaoMs)
        id = requestAnimationFrame(quadro) // agenda o próximo quadro
      }
      quadro()
      return () => cancelAnimationFrame(id) // limpeza: para o loop ao pausar/fechar
    }

    // Parado, pausado ou terminado: desliza suavemente até a posição e a cor finais
    el.style.transition = 'stroke-dashoffset .45s cubic-bezier(.4,0,.2,1), stroke .45s'
    if (status === 'terminou') desenhar(1)
    else if (status === 'pausado') desenhar(1 - restanteSalvo / duracaoMs)
    else desenhar(0)
  }, [status, endsAt, restanteSalvo, duracaoMs])

  return (
    <svg width="230" height="230" viewBox="0 0 230 230" className="anel" aria-hidden="true">
      <circle className="anel-trilho" cx="115" cy="115" r={R} />
      <circle ref={progRef} className="anel-prog" cx="115" cy="115" r={R}
        strokeDasharray={CIRC} strokeDashoffset={CIRC} />
    </svg>
  )
}
