// Ícone de tomate: o "mascote" do Pomodoro. Desenhado só com traço (sem cor própria):
// usa a cor do texto onde estiver (currentColor), então combina com qualquer tema.
// Props: size (tamanho em px), traco (espessura da linha), className.
export default function Tomate({ size = 20, traco = 1.7, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={traco} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="14" rx="8.5" ry="7.5" />
      <path d="M12 6.5V3.5" />
      <path d="M12 6.8c-1.6-1.6-3.6-1.9-5-1.2 1 1.3 2.8 2 5 1.2z" />
      <path d="M12 6.8c1.6-1.6 3.6-1.9 5-1.2-1 1.3-2.8 2-5 1.2z" />
    </svg>
  )
}
