// Pomo-chan, o mascote: um tomatinho de traço com carinha. A expressão (humor) muda
// conforme o que está acontecendo (veja humorDoMascote em lib/colheita.js).
// Não tem cor própria: usa a cor do texto, então combina com qualquer tema.
const Olhos = ({ y }) => (
  <>
    <circle cx="9.2" cy={y} r=".85" fill="currentColor" stroke="none" />
    <circle cx="14.8" cy={y} r=".85" fill="currentColor" stroke="none" />
  </>
)

export default function Mascote({ humor = 'neutro', size = 80 }) {
  return (
    <svg className={`mascote ${humor}`} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" role="img"
      aria-label={`Pomo-chan, o mascote (${humor})`}>
      {/* corpo, talo e folhinhas */}
      <ellipse cx="12" cy="14" rx="8.5" ry="7.5" />
      <path d="M12 6.5V3.5" />
      <path d="M12 6.8c-1.6-1.6-3.6-1.9-5-1.2 1 1.3 2.8 2 5 1.2z" />
      <path d="M12 6.8c1.6-1.6 3.6-1.9 5-1.2-1 1.3-2.8 2-5 1.2z" />
      {/* bochechas */}
      <circle cx="6.9" cy="15.6" r="1.05" fill="currentColor" stroke="none" opacity=".22" />
      <circle cx="17.1" cy="15.6" r="1.05" fill="currentColor" stroke="none" opacity=".22" />
      {/* carinha, de acordo com o humor */}
      {humor === 'neutro' && (<><Olhos y={13.6} /><path d="M10.6 15.8q1.4 1 2.8 0" /></>)}
      {humor === 'feliz' && (<><path d="M8.2 14q1-1.7 2 0" /><path d="M13.8 14q1-1.7 2 0" /><path d="M10 15.6q2 2.4 4 0" /></>)}
      {humor === 'foco' && (<><Olhos y={13.9} /><path d="M8 12.3l2.4.3" /><path d="M16 12.3l-2.4.3" /><path d="M11 16.2h2" /></>)}
      {humor === 'triste' && (<><Olhos y={14.1} /><path d="M7.8 12.6l2.8-.8" /><path d="M16.2 12.6l-2.8-.8" /><path d="M10.2 17q1.8-1.9 3.6 0" /></>)}
      {humor === 'sono' && (<><path d="M8.3 14h1.8" /><path d="M13.9 14h1.8" /><circle cx="12" cy="16.3" r=".6" /><path d="M19 2.5h2.2l-2.2 2.4h2.2" /></>)}
    </svg>
  )
}
