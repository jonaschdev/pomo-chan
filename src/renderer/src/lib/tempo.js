// Converte milissegundos em texto "mm:ss" (ex.: 125000 -> "02:05").
// Usado no timer grande, no mini timer e no texto do ícone da bandeja.
export function formatarTempo(ms) {
  const seg = Math.ceil(ms / 1000)
  return `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`
}
