// Timer em miniatura: aparece no canto da janela quando você está em outra aba
// (Livros, Cozy, Ajustes ou Sobre) e o timer está em andamento, pausado ou terminado.
// Clicar no tempo volta para a aba do timer; o botão redondo pausa, retoma ou avança.
import { formatarTempo } from '../lib/tempo'

export default function MiniTimer({ timer, aoAbrir }) {
  const { fase, status, restante, duracaoMs } = timer
  const progresso = Math.min(1, Math.max(0, 1 - restante / duracaoMs)) // 0 a 1
  const calor = Math.min(1, Math.max(0, (progresso - 0.75) / 0.25)) // mesma regra do anel: esquenta no fim

  // O botão redondo muda de função conforme o estado
  const acao = status === 'rodando' ? timer.pausar : status === 'pausado' ? timer.iniciar : timer.avancar
  const rotulo = status === 'rodando' ? 'Pausar' : status === 'pausado' ? 'Retomar' : 'Próxima etapa'

  return (
    <div className="mini vidro" style={{ '--calor': calor }}>
      <button className="mini-abrir" onClick={aoAbrir} aria-label="Voltar ao timer">
        <span className="mini-fase">{fase === 'estudo' ? 'Estudo' : 'Pausa'}</span>
        <span className="mini-tempo">{formatarTempo(restante)}</span>
      </button>
      <button className="passo" onClick={acao} aria-label={rotulo} title={rotulo}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {status === 'rodando' ? (
            <>
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </>
          ) : status === 'pausado' ? (
            <path d="M8 5v14l11-7z" />
          ) : (
            <path d="M5 12h14M13 6l6 6-6 6" fill="none" />
          )}
        </svg>
      </button>
      <div className="mini-barra" style={{ width: `${progresso * 100}%` }} />
    </div>
  )
}
