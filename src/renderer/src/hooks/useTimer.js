// =====================================================================
// useTimer — a lógica do cronômetro.
// Um "hook" é uma função que começa com "use" e guarda lógica reutilizável.
//
// IDEIA CENTRAL: não contamos "menos 1 segundo" a cada tick (isso fica
// impreciso). Guardamos o MOMENTO em que o timer termina (`endsAt`) e, a
// cada 100 ms, calculamos quanto falta = endsAt - agora. Assim ele
// continua certo mesmo com o app minimizado ou fechado e reaberto.
//
// Estado do timer (é o que vai para o arquivo de dados):
//   fase:       'estudo' | 'pausa'
//   status:     'parado' | 'rodando' | 'pausado' | 'terminou'
//   endsAt:     momento (ms) em que termina, quando está rodando
//   restanteMs: quanto faltava quando foi pausado
// =====================================================================
import { useEffect, useRef, useState } from 'react'

export default function useTimer({ config, timer, setTimer, aoTerminar }) {
  // `agora` existe só para forçar o React a redesenhar o número do tempo (10x por segundo)
  const [agora, setAgora] = useState(Date.now())

  const duracao = (fase) => (fase === 'estudo' ? config.estudoMin : config.pausaMin) * 60000

  // Enquanto está rodando, atualiza `agora` a cada 100 ms
  useEffect(() => {
    if (timer.status !== 'rodando') return
    const id = setInterval(() => setAgora(Date.now()), 100)
    return () => clearInterval(id) // limpeza: para o relógio quando sai de "rodando"
  }, [timer.status])

  // Quanto tempo falta (em ms), conforme o status
  let restante
  if (timer.status === 'rodando') restante = Math.max(0, timer.endsAt - agora)
  else if (timer.status === 'terminou') restante = 0
  else restante = timer.restanteMs ?? duracao(timer.fase)

  // Guardamos a função mais recente em uma "ref" para o efeito abaixo
  // sempre usar o volume e o som atuais, sem precisar reiniciar o efeito.
  const aoTerminarRef = useRef(aoTerminar)
  aoTerminarRef.current = aoTerminar

  // Chegou a zero? Toca o alarme e então: no modo AUTOMÁTICO vai direto para a próxima
  // etapa; no MANUAL para e espera a pessoa clicar (status "terminou").
  useEffect(() => {
    if (timer.status === 'rodando' && restante === 0) {
      aoTerminarRef.current(timer.fase, timer.endsAt) // endsAt = hora exata em que terminou
      if (config.autoAvancar) {
        setAgora(Date.now())
        setTimer((t) => {
          const fase = t.fase === 'estudo' ? 'pausa' : 'estudo'
          // a nova etapa começa de onde a anterior terminou, para não acumular atraso
          const base = Math.max(t.endsAt, Date.now() - 500)
          return { ...t, fase, status: 'rodando', endsAt: base + duracao(fase), restanteMs: null }
        })
      } else {
        setTimer((t) => ({ ...t, status: 'terminou', endsAt: null, restanteMs: 0 }))
      }
    }
  }, [timer.status, timer.fase, timer.endsAt, restante, setTimer, config.autoAvancar])

  // ---- Ações (os botões chamam estas funções) ----
  // CORREÇÃO do "pulo" de ~3 segundos ao iniciar: antes, `agora` ficava velho (do último
  // tick) e o primeiro desenho calculava "endsAt - agora" com um valor desatualizado.
  // Agora atualizamos `agora` na MESMA hora em que definimos o `endsAt`.
  const iniciar = () => {
    const t0 = Date.now()
    setAgora(t0)
    setTimer((t) => ({
      ...t,
      status: 'rodando',
      endsAt: t0 + (t.restanteMs ?? duracao(t.fase)),
      restanteMs: null
    }))
  }
  const pausar = () =>
    setTimer((t) => ({
      ...t,
      status: 'pausado',
      restanteMs: Math.max(0, t.endsAt - Date.now()),
      endsAt: null
    }))
  const resetar = () => setTimer((t) => ({ ...t, status: 'parado', endsAt: null, restanteMs: null }))
  // Avançar: vai para a outra fase (estudo <-> pausa) e já começa a contar
  const avancar = () => {
    const t0 = Date.now()
    setAgora(t0)
    setTimer((t) => {
      const fase = t.fase === 'estudo' ? 'pausa' : 'estudo'
      return { ...t, fase, status: 'rodando', endsAt: t0 + duracao(fase), restanteMs: null }
    })
  }

  // O anel (Anel.jsx) calcula o próprio progresso 60x por segundo a partir destes dados
  return {
    fase: timer.fase, status: timer.status, restante,
    duracaoMs: duracao(timer.fase), endsAt: timer.endsAt, restanteSalvo: timer.restanteMs,
    iniciar, pausar, resetar, avancar
  }
}
