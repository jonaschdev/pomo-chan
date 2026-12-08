// Ajustes: tema, som do alarme (inclusive um MP3 seu) e volume. Cada mudança altera
// `config` no App, que é salvo automaticamente.
import { LISTA_SONS, tocarAlarme, limparSomPersonalizado } from '../lib/alarme'
import { PALETA, corDestaque } from '../lib/paleta'

export default function AjustesView({ config, setConfig }) {
  // mudar('volume', 0.5) troca só esse campo e mantém os outros
  const mudar = (campo, valor) => setConfig((c) => ({ ...c, [campo]: valor }))

  // Lista de sons: os do app + o seu, se já tiver escolhido um
  const sons = config.somPersonalizado
    ? [...LISTA_SONS, { id: 'personalizado', nome: `Meu som: ${config.somPersonalizado}` }]
    : LISTA_SONS

  const escolherArquivo = async () => {
    const r = await window.api.escolherSom() // abre o seletor de arquivos (processo main)
    if (!r) return // a pessoa cancelou
    limparSomPersonalizado() // esquece o arquivo antigo guardado na memória
    setConfig((c) => ({ ...c, somPersonalizado: r.nome, som: 'personalizado' }))
  }
  const removerArquivo = async () => {
    await window.api.removerSom()
    limparSomPersonalizado()
    setConfig((c) => ({ ...c, somPersonalizado: null, som: c.som === 'personalizado' ? 'sino' : c.som }))
  }

  return (
    <div className="entrada">
      <h1 className="h1">Ajustes</h1>

      <section className="secao">
        <div className="secao-nome">Tema</div>
        <div className="seg">
          {['escuro', 'claro'].map((t) => (
            <button key={t} className={config.tema === t ? 'ativo' : ''} onClick={() => mudar('tema', t)}>
              {t === 'escuro' ? 'Escuro' : 'Claro'}
            </button>
          ))}
        </div>
      </section>

      <section className="secao">
        <div className="secao-nome">Estilo</div>
        <div className="seg">
          {[['glass', 'Glass'], ['limpo', 'Limpo']].map(([id, nome]) => (
            <button key={id} className={config.estilo === id ? 'ativo' : ''} onClick={() => mudar('estilo', id)}>
              {nome}
            </button>
          ))}
        </div>
        <p className="dica">Glass tem o efeito de vidro nos botões. Limpo é sem efeitos, só cores lisas.</p>
      </section>

      <section className="secao">
        <div className="secao-nome">Cor de destaque</div>
        <div className="cores">
          {PALETA.map((p) => (
            <button key={p.id} title={p.nome} aria-label={p.nome}
              className={'cor' + (config.destaque === p.id ? ' sel' : '')}
              style={{ background: corDestaque(p.id, config.tema).cor }}
              onClick={() => mudar('destaque', p.id)} />
          ))}
        </div>
      </section>

      <section className="secao">
        <div className="secao-nome">Ao fechar a janela</div>
        <div className="seg">
          {[['sair', 'Sair do app'], ['bandeja', 'Manter na bandeja']].map(([id, nome]) => (
            <button key={id} className={config.aoFechar === id ? 'ativo' : ''} onClick={() => mudar('aoFechar', id)}>
              {nome}
            </button>
          ))}
        </div>
        <p className="dica">
          Na bandeja, o Pomo-chan continua funcionando em segundo plano. Clique com o botão direito no ícone
          (perto do relógio) para ver o timer e os ajustes.
        </p>
      </section>

      <section className="secao">
        <div className="secao-nome">Som do alarme</div>
        <div className="linha-ajuste">
          <select className="campo" aria-label="Som do alarme" value={config.som}
            onChange={(e) => mudar('som', e.target.value)}>
            {sons.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
          </select>
          <button className="vidro btn-vidro" onClick={() => tocarAlarme(config.som, config.volume)}>Ouvir</button>
        </div>
        <div className="linha-ajuste" style={{ marginTop: 12 }}>
          <button className="vidro btn-vidro" onClick={escolherArquivo}>Escolher meu som (MP3)</button>
          {config.somPersonalizado && <button className="link" onClick={removerArquivo}>Remover meu som</button>}
        </div>
        <p className="dica">Aceita MP3, WAV, OGG e M4A. O alarme toca no máximo 20 segundos.</p>
      </section>

      <section className="secao">
        <div className="secao-nome">Volume</div>
        <input className="range" type="range" min="0" max="100" aria-label="Volume do alarme"
          value={Math.round(config.volume * 100)} onChange={(e) => mudar('volume', Number(e.target.value) / 100)} />
      </section>
    </div>
  )
}
