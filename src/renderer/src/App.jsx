// =====================================================================
// App — o componente raiz. Guarda os dados que várias telas usam
// (configurações, timer, livros), carrega/salva no disco e escolhe
// qual tela mostrar.
//
// CONCEITOS DE REACT USADOS AQUI:
//  • useState: cria um dado que, ao mudar, faz a tela ser redesenhada.
//      const [valor, setValor] = useState(inicial)
//  • useEffect: roda um código em momentos certos (ao abrir, ou quando
//      algum dado da lista [dependências] muda).
//  • props: dados que um componente pai passa para o filho (<Filho a={1} />).
// =====================================================================
import { useEffect, useRef, useState } from 'react'
import Sidebar from './components/Sidebar'
import BotaoTema from './components/BotaoTema'
import TimerView from './components/TimerView'
import LivrosView from './components/LivrosView'
import AjustesView from './components/AjustesView'
import CozyView from './components/CozyView'
import SobreView from './components/SobreView'
import MiniTimer from './components/MiniTimer'
import SprintsView from './components/SprintsView'
import Tomate from './components/Tomate'
import { periodo } from './lib/sprints'
import { chaveDoDia, colheitaInicial, humorDoMascote, nivelDoFogo, sequencia } from './lib/colheita'
import { formatarTempo } from './lib/tempo'
import useTimer from './hooks/useTimer'
import { tocarAlarme } from './lib/alarme'
import { corDestaque } from './lib/paleta'
import { INFO } from './lib/info'

// Valores iniciais, usados na primeira vez que o app abre
const PADRAO = {
  config: { estudoMin: 25, pausaMin: 5, tema: 'escuro', estilo: 'glass', destaque: 'neutro', aoFechar: 'sair', autoAvancar: true, metaSprints: 4, som: 'sino', somPersonalizado: null, volume: 0.6 },
  timer: { titulo: '', fase: 'estudo', status: 'parado', endsAt: null, restanteMs: null }
}

export default function App() {
  const [carregado, setCarregado] = useState(false)
  const [aba, setAba] = useState('timer') // 'timer' | 'livros' | 'ajustes'
  const [config, setConfig] = useState(PADRAO.config)
  const [timerSalvo, setTimerSalvo] = useState(PADRAO.timer)
  const [livros, setLivros] = useState([])
  const [sprints, setSprints] = useState([]) // cada sprint = um tempo de estudo concluído: { em, minutos, titulo }
  const [colheita, setColheita] = useState({ tomates: 0, moedas: 0, dias: [] }) // tomates, moedas e dias estudados
  const [ganho, setGanho] = useState(null) // aviso temporário "+45 moedas" depois de cada sprint
  const jaContadas = useRef(new Set()) // sprints já processadas (evita contar duas vezes)

  // 1) Ao abrir o app: lê o que foi salvo da última vez
  useEffect(() => {
    window.api.lerDados().then((d) => {
      setConfig({ ...PADRAO.config, ...d.config })
      setTimerSalvo({ ...PADRAO.timer, ...d.timer })
      setLivros(d.livros ?? [])
      setSprints(d.sprints ?? [])
      // Se ainda não existe colheita salva (versão anterior), cria a partir das sprints que já havia
      setColheita(d.colheita ?? colheitaInicial(d.sprints ?? []))
      setCarregado(true)
    })
  }, []) // lista vazia = roda só uma vez

  // 2) Sempre que algo importante mudar: salva tudo no disco
  useEffect(() => {
    if (carregado) window.api.salvarDados({ config, timer: timerSalvo, livros, sprints, colheita })
  }, [carregado, config, timerSalvo, livros, sprints, colheita])

  // 3) Aplica o tema (claro/escuro): o CSS lê o atributo data-tema
  useEffect(() => {
    const raiz = document.documentElement
    raiz.dataset.tema = config.tema // claro | escuro
    raiz.dataset.estilo = config.estilo // glass | limpo
    const d = corDestaque(config.destaque, config.tema) // cor de destaque escolhida
    raiz.style.setProperty('--destaque', d.cor)
    raiz.style.setProperty('--destaque-texto', d.texto)
    // também pinta a barra de título do Windows (minimizar/maximizar/fechar) na cor do app
    if (carregado) window.api.definirTema(config.tema, config.estilo)
  }, [config.tema, config.estilo, config.destaque, carregado])

  // Quando o tempo acaba: toca o alarme e mostra uma notificação do Windows
  const aoTerminar = (fase, terminouEm) => {
    tocarAlarme(config.som, config.volume)
    // Terminou um tempo de ESTUDO por completo = 1 sprint. (Pular a etapa com a setinha não conta.)
    if (fase === 'estudo') {
      const em = Math.min(terminouEm ?? Date.now(), Date.now()) // hora em que terminou; também identifica a sprint
      if (!jaContadas.current.has(em) && !sprints.some((s) => s.em === em)) {
        jaContadas.current.add(em) // evita contar duas vezes
        const minutos = config.estudoMin
        setSprints((l) => [...l, { em, minutos, titulo: timerSalvo.titulo.trim() }])
        // Colheita: 1 tomate por sprint, 1 moeda por minuto de estudo, e este dia entra na sequência
        const dia = chaveDoDia(em)
        setColheita((c) => ({
          tomates: c.tomates + 1,
          moedas: c.moedas + minutos,
          dias: c.dias.includes(dia) ? c.dias : [...c.dias, dia]
        }))
        setGanho({ id: em, moedas: minutos })
      }
    }
    const auto = config.autoAvancar
    // se esta sprint completou a meta do dia, o título da notificação comemora
    const bateuMeta = fase === 'estudo' && config.metaSprints > 0 && periodo(sprints, 'dia').length + 1 === config.metaSprints
    window.api.notificar(
      bateuMeta ? 'Meta do dia batida!' : fase === 'estudo' ? 'Hora da pausa' : 'Pausa terminou',
      fase === 'estudo'
        ? `Seu tempo de estudo acabou. +${config.estudoMin} moedas.${auto ? ' A pausa já começou.' : ''}`
        : (auto ? 'Voltando ao estudo.' : 'Vamos voltar ao estudo?')
    )
  }

  // O timer vive aqui no App (e não na tela) para continuar contando
  // mesmo quando você troca de aba.
  const timer = useTimer({ config, timer: timerSalvo, setTimer: setTimerSalvo, aoTerminar })

  // Atalhos vindos do ícone da bandeja (menu do botão direito): abrir o Timer ou os Ajustes
  useEffect(() => window.api.aoIrParaAba((a) => setAba(a)), [])
  // Avisa o processo main o que fazer ao fechar a janela: sair do app ou ficar na bandeja
  useEffect(() => {
    if (carregado) window.api.definirAoFechar(config.aoFechar)
  }, [carregado, config.aoFechar])
  // Mantém o texto do ícone da bandeja atualizado (uma vez por segundo)
  const segundos = Math.ceil(timer.restante / 1000)
  useEffect(() => {
    if (!carregado) return
    const nome = timer.fase === 'estudo' ? 'Estudo' : 'Pausa'
    window.api.atualizarTray(timer.status === 'parado' ? 'Timer' : `${nome} · ${formatarTempo(timer.restante)}`)
  }, [carregado, timer.status, timer.fase, segundos]) // eslint-disable-line react-hooks/exhaustive-deps
  // O aviso "+45 moedas" some sozinho depois de 4 segundos
  useEffect(() => {
    if (!ganho) return
    const id = setTimeout(() => setGanho(null), 4000)
    return () => clearTimeout(id)
  }, [ganho])

  // Sequência de dias, tamanho do fogo e humor do mascote (contas simples, não são hooks)
  const seq = sequencia(colheita.dias)
  const nivel = nivelDoFogo(seq.n)
  const humor = humorDoMascote(timer, seq)

  if (!carregado) return null // espera ler os dados antes de desenhar

  const alternarTema = () =>
    setConfig((c) => ({ ...c, tema: c.tema === 'escuro' ? 'claro' : 'escuro' }))

  return (
    <div className="app">
      <div className="barra-titulo"><Tomate size={14} /> {INFO.nome}</div>
      <div className="blob blob1" />
      <div className="blob blob2" />
      <div className="layout">
        <Sidebar aba={aba} setAba={setAba} />
        <main className="painel principal">
          <BotaoTema tema={config.tema} aoClicar={alternarTema} />
          {aba === 'timer' && (
            <TimerView
              timer={timer}
              config={config}
              setConfig={setConfig}
              titulo={timerSalvo.titulo}
              sprintsHoje={periodo(sprints, 'dia').length}
              colheita={colheita}
              seq={seq}
              nivel={nivel}
              humor={humor}
              setTitulo={(titulo) => setTimerSalvo((t) => ({ ...t, titulo }))}
            />
          )}
          {aba === 'sprints' && <SprintsView sprints={sprints} setSprints={setSprints} colheita={colheita} seq={seq} nivel={nivel} humor={humor} />}
          {aba === 'livros' && <LivrosView livros={livros} setLivros={setLivros} />}
          {aba === 'cozy' && <CozyView />}
          {aba === 'ajustes' && <AjustesView config={config} setConfig={setConfig} />}
          {aba === 'sobre' && <SobreView />}
        </main>
        {/* Timer em miniatura no canto, quando estamos em outra aba e há um timer em andamento */}
        {aba !== 'timer' && timerSalvo.status !== 'parado' && (
          <MiniTimer timer={timer} aoAbrir={() => setAba('timer')} />
        )}
        {ganho && (
          <div className="toast vidro" key={ganho.id}>
            <Tomate size={16} /> +{ganho.moedas} {ganho.moedas === 1 ? 'moeda' : 'moedas'}
          </div>
        )}
      </div>
    </div>
  )
}
