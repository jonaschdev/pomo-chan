// Tela do timer. Não tem lógica de tempo: só mostra o que o hook useTimer calcula
// e chama as ações dele (iniciar, pausar, resetar, avancar) quando você clica.
import Anel from './Anel'
import Tomate from './Tomate'
import Mascote from './Mascote'
import TomateFogo from './TomateFogo'
import Moeda from './Moeda'
import { formatarTempo } from '../lib/tempo'

// Uma linha "Rótulo [−5][−1] valor [+1][+5]". Componentes pequenos como este evitam repetir código.
// `passos` são os botões de ajuste (os negativos ficam à esquerda do valor, os positivos à direita).
function LinhaTempo({ rotulo, valor, passos = [-5, -1, 1, 5], aoMudar, desativado }) {
  const botao = (d) => (
    <button key={d} className="pilula" disabled={desativado}
      aria-label={`${d > 0 ? 'Aumentar' : 'Diminuir'} ${rotulo.toLowerCase()} em ${Math.abs(d)}`}
      onClick={() => aoMudar(d)}>
      {d > 0 ? `+${d}` : `−${Math.abs(d)}`}
    </button>
  )
  return (
    <div className="linha-tempo">
      <span>{rotulo}</span>
      <span className="passos">
        {passos.filter((d) => d < 0).map(botao)}
        <span className="valor-tempo">{valor}</span>
        {passos.filter((d) => d > 0).map(botao)}
      </span>
    </div>
  )
}

export default function TimerView({ timer, config, setConfig, titulo, setTitulo, sprintsHoje, colheita, seq, nivel, humor }) {
  const { fase, status, restante } = timer
  const meta = config.metaSprints // 0 = sem meta

  // Muda um número da configuração, mantendo entre min e max
  const ajustar = (campo, min = 1, max = 180) => (delta) =>
    setConfig((c) => ({ ...c, [campo]: Math.min(max, Math.max(min, c[campo] + delta)) }))

  const texto = formatarTempo(restante) // "mm:ss"
  const podeEditar = status === 'parado' // só dá para mudar os tempos com o timer parado
  const rotuloPrincipal = status === 'rodando' ? 'Pausar' : status === 'pausado' ? 'Retomar' : 'Iniciar'

  // Progresso da meta do dia: sprints feitas hoje / meta
  const bateuMeta = meta > 0 && sprintsHoje >= meta
  const porcentagem = meta > 0 ? Math.min(100, (sprintsHoje / meta) * 100) : 0
  const textoMeta = meta === 0 ? `Sprints hoje: ${sprintsHoje}` : bateuMeta ? 'Meta batida!' : `${sprintsHoje} de ${meta} sprints`

  return (
    <div className="tela">
      {/* Canto esquerdo: sequência de dias (fogo) e moedas. Canto direito: o mascote */}
      <div className="canto canto-esq">
        <div className="vidro chip" title={seq.emRisco ? 'Estude hoje para manter o fogo aceso' : 'Dias seguidos estudando'}>
          <TomateFogo nivel={nivel} size={22} /> {seq.n} {seq.n === 1 ? 'dia' : 'dias'}
        </div>
        <div className="vidro chip" title="Moedas: 1 por minuto de estudo">
          <Moeda size={15} /> {colheita.moedas}
        </div>
      </div>
      <div className="canto canto-dir">
        <Mascote humor={humor} size={84} />
      </div>

      {/* O título fica FORA do círculo; é opcional (ex.: nome da disciplina) */}
      <input className="titulo" value={titulo} placeholder="Título (ex.: disciplina)"
        aria-label="Título da sessão" onChange={(e) => setTitulo(e.target.value)} />

      <div className="cartao-tempo">
        <LinhaTempo rotulo="Tempo de estudo" valor={`${config.estudoMin} min`}
          aoMudar={ajustar('estudoMin')} desativado={!podeEditar} />
        <LinhaTempo rotulo="Tempo de pausa" valor={`${config.pausaMin} min`}
          aoMudar={ajustar('pausaMin')} desativado={!podeEditar} />
        <LinhaTempo rotulo="Meta de sprints" valor={meta === 0 ? 'Sem meta' : `${meta}`} passos={[-1, 1]}
          aoMudar={ajustar('metaSprints', 0, 12)} />
      </div>

      <div className="anel-caixa">
        <Anel status={status} endsAt={timer.endsAt} restanteSalvo={timer.restanteSalvo} duracaoMs={timer.duracaoMs} />
        <div className="anel-centro">
          <div className="fase">{fase === 'estudo' ? 'Estudo' : 'Pausa'}</div>
          <div className="tempo">{texto}</div>
          <div className="fase meta-texto">
            {bateuMeta && <Tomate size={13} />}
            {textoMeta}
          </div>
          {meta > 0 && (
            <div className="meta-barra" role="progressbar" aria-valuemin={0} aria-valuemax={meta} aria-valuenow={sprintsHoje}>
              <div className="meta-fill" style={{ width: `${porcentagem}%` }} />
            </div>
          )}
        </div>
      </div>

      <div className="botoes">
        {status === 'terminou' ? (
          <button className="btn-principal" onClick={timer.avancar}>
            {fase === 'estudo' ? 'Começar pausa' : 'Voltar ao estudo'}
          </button>
        ) : (
          <>
            <button className="btn-principal" onClick={status === 'rodando' ? timer.pausar : timer.iniciar}>
              {rotuloPrincipal}
            </button>
            <button className="vidro btn-vidro" onClick={timer.resetar}>Resetar</button>
            <button className="vidro btn-redondo" aria-label="Pular para a próxima fase" onClick={timer.avancar}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Escolha: ao acabar o tempo, ir sozinho para a próxima etapa ou esperar um clique */}
      <div className="proxima">
        <span className="dica">Próxima etapa</span>
        <div className="seg">
          {[[true, 'Automática'], [false, 'Manual']].map(([valor, nome]) => (
            <button key={nome} className={config.autoAvancar === valor ? 'ativo' : ''}
              onClick={() => setConfig((c) => ({ ...c, autoAvancar: valor }))}>
              {nome}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
