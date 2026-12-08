// Ícone da sequência de dias: um tomatinho com fogo em cima.
// nivel 0 = apagado (só uma fumacinha); de 1 a 5 a chama cresce, ganha preenchimento,
// uma chama interna, faíscas e brilho. É o único detalhe colorido do app (laranja).
const ESCALA = [0, 0.55, 0.7, 0.85, 1, 1.12] // tamanho da chama em cada nível
const BRILHO = [0, 0, 2, 4, 7, 11] // brilho (em px) em volta da chama
const CHAMA = 'M0 0C-4 0 -5 -3 -5 -5.5C-5 -9 -1.5 -9.5 0 -13C1.5 -9.5 5 -9 5 -5.5C5 -3 4 0 0 0Z'
const MIOLO = 'M0 0C-2 0 -2.5 -1.5 -2.5 -2.8C-2.5 -4.5 -.8 -4.8 0 -6.5C.8 -4.8 2.5 -4.5 2.5 -2.8C2.5 -1.5 2 0 0 0Z'

export default function TomateFogo({ nivel = 0, size = 28 }) {
  const k = ESCALA[nivel]
  const laranja = { stroke: 'var(--laranja)' }
  return (
    <svg className="tomate-fogo" width={size} height={(size * 31) / 24} viewBox="0 -3 24 31" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      style={{ filter: BRILHO[nivel] ? `drop-shadow(0 0 ${BRILHO[nivel]}px var(--laranja))` : undefined }}>
      <ellipse cx="12" cy="21" rx="7.2" ry="6.3" />
      {nivel === 0 ? (
        <path d="M12 14.6c-1-1.4 1-2.2 0-3.6" opacity=".5" />
      ) : (
        <>
          {/* a chama: o grupo de fora só posiciona e aumenta; o de dentro balança (animação CSS) */}
          <g transform={`translate(12 15) scale(${k})`}>
            <g className="chama">
              <path d={CHAMA} strokeWidth={1.6 / k}
                style={{ ...laranja, fill: nivel >= 2 ? 'color-mix(in srgb, var(--laranja) 30%, transparent)' : 'none' }} />
              {nivel >= 3 && <path d={MIOLO} strokeWidth={1.4 / k} style={laranja} />}
            </g>
          </g>
          {nivel >= 4 && (
            <g strokeWidth="1.4" style={laranja}>
              <path d="M3.5 5v3M2 6.5h3" />
              <path d="M20.5 3v2.4M19.3 4.2h2.4" />
              {nivel >= 5 && <path d="M3 14v2M2 15h2" />}
            </g>
          )}
        </>
      )}
    </svg>
  )
}
