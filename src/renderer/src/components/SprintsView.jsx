// Aba Sprints: acompanhamento do dia, da semana e do mês, cada um separado.
// Os gráficos são feitos só com <div> e CSS (sem biblioteca): a altura de cada barra
// e a cor de cada quadradinho vêm de uma conta simples sobre a contagem.
import Tomate from './Tomate'
import Mascote from './Mascote'
import TomateFogo from './TomateFogo'
import Moeda from './Moeda'
import { melhorSequencia, mensagemDoMascote } from '../lib/colheita'
import { periodo, resumo, porDiaDaSemana, porDiaDoMes, formatarMinutos } from '../lib/sprints'

const DIAS_SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']

export default function SprintsView({ sprints, setSprints, colheita, seq, nivel, humor }) {
  const hoje = periodo(sprints, 'dia')
  const semana = periodo(sprints, 'semana')
  const mes = periodo(sprints, 'mes')

  const porSemana = porDiaDaSemana(semana)
  const maxSemana = Math.max(1, ...porSemana)
  const { contagens, deslocamento, hoje: diaHoje } = porDiaDoMes(mes)
  const maxMes = Math.max(1, ...contagens)
  const nomeMes = new Date().toLocaleDateString('pt-BR', { month: 'long' })
  const melhor = melhorSequencia(colheita.dias)

  const limpar = () => {
    if (window.confirm('Apagar o histórico de sprints? Suas moedas, tomates e sequência de dias não são apagados.')) setSprints([])
  }

  return (
    <div className="entrada">
      <h1 className="h1">Sprints</h1>
      <p className="dica" style={{ marginTop: -8 }}>
        Cada tempo de estudo concluído até o fim conta como 1 sprint.
      </p>

      {/* Mascote, sequência de dias (fogo), tomates colhidos e moedas */}
      <div className="pomo-topo">
        <Mascote humor={humor} size={96} />
        <div>
          <div className="pomo-msg">{mensagemDoMascote(humor, seq)}</div>
          <div className="pomo-stats">
            <span className="vidro chip"><TomateFogo nivel={nivel} size={22} /> {seq.n} {seq.n === 1 ? 'dia seguido' : 'dias seguidos'}</span>
            <span className="vidro chip"><Tomate size={14} /> {colheita.tomates} {colheita.tomates === 1 ? 'tomate colhido' : 'tomates colhidos'}</span>
            <span className="vidro chip"><Moeda size={15} /> {colheita.moedas} moedas</span>
          </div>
          <p className="dica">
            Melhor sequência: {melhor} {melhor === 1 ? 'dia' : 'dias'}. Cada minuto de estudo concluído vale 1 moeda,
            para decorar o quarto no Cozy (em breve).
          </p>
        </div>
      </div>

      {/* Três cartões: hoje, semana e mês, cada um com sua contagem e tempo de foco */}
      <div className="cartoes-sprint">
        {[['Hoje', hoje], ['Esta semana', semana], [`Em ${nomeMes}`, mes]].map(([nome, lista]) => {
          const r = resumo(lista)
          return (
            <div key={nome} className="cartao-sprint">
              <div className="sprint-num">{r.quantidade}</div>
              <div className="sprint-nome">{nome}</div>
              <div className="dica">{formatarMinutos(r.minutos)} de foco</div>
            </div>
          )
        })}
      </div>

      <div className="secao-nome">Semana</div>
      <div className="barras">
        {porSemana.map((n, i) => (
          <div key={i} className="barra-col">
            <span>{n}</span>
            <div className="barra-fill" style={{ height: n ? 10 + (n / maxSemana) * 60 : 4, opacity: n ? 1 : 0.3 }} />
            <span>{DIAS_SEMANA[i]}</span>
          </div>
        ))}
      </div>

      <div className="secao-nome">Mês de {nomeMes}</div>
      <div className="mes-grade">
        {Array.from({ length: deslocamento }, (_, i) => <div key={'v' + i} />)}
        {contagens.map((n, i) => (
          <div key={i} className={'dia' + (i + 1 === diaHoje ? ' hoje' : '')}
            title={`Dia ${i + 1}: ${n} ${n === 1 ? 'sprint' : 'sprints'}`}
            style={{ background: n ? `color-mix(in srgb, var(--destaque) ${12 + (n / maxMes) * 26}%, transparent)` : 'var(--campo)' }}>
            {i + 1}
          </div>
        ))}
      </div>

      <div className="secao-nome">Hoje</div>
      {hoje.length === 0 && <p className="dica">Nenhuma sprint hoje ainda. Bons estudos!</p>}
      {[...hoje].reverse().map((s) => (
        <div key={s.em} className="sprint-item">
          <Tomate size={14} />
          <span>{new Date(s.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
          <span>{s.minutos} min</span>
          <span className="dica">{s.titulo || 'Sem título'}</span>
        </div>
      ))}

      {sprints.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <button className="link" onClick={limpar}>Apagar todos os registros</button>
        </div>
      )}
    </div>
  )
}
