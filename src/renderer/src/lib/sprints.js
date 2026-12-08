// =====================================================================
// SPRINTS — funções para contar e agrupar as sprints por dia, semana e mês.
// Uma sprint é um objeto { em, minutos, titulo }:
//   em      = momento (ms) em que o tempo de estudo terminou
//   minutos = quanto durou aquele tempo de estudo
//   titulo  = o título da sessão naquele momento (ex.: a disciplina)
// A semana começa na SEGUNDA-feira. Para começar no domingo, mude o "+ 6" por "+ 7"
// e o "% 7" continua igual, em inicioDaSemana, porDiaDaSemana e porDiaDoMes.
// =====================================================================

export const inicioDoDia = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

export function inicioDaSemana(d = new Date()) {
  const inicio = inicioDoDia(d)
  const diasDesdeSegunda = (inicio.getDay() + 6) % 7 // 0 = segunda ... 6 = domingo
  inicio.setDate(inicio.getDate() - diasDesdeSegunda)
  return inicio
}

export const inicioDoMes = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), 1)

// Sprints de um período: 'dia' (hoje), 'semana' (desta semana) ou 'mes' (deste mês)
export function periodo(sprints, tipo) {
  const agora = new Date()
  const inicio = tipo === 'dia' ? inicioDoDia(agora) : tipo === 'semana' ? inicioDaSemana(agora) : inicioDoMes(agora)
  return sprints.filter((s) => s.em >= inicio.getTime())
}

// Quantidade de sprints e total de minutos de estudo de uma lista
export function resumo(lista) {
  return { quantidade: lista.length, minutos: lista.reduce((total, s) => total + s.minutos, 0) }
}

// Lista com 7 números: sprints de segunda a domingo (da semana atual)
export function porDiaDaSemana(listaDaSemana) {
  const contagens = Array(7).fill(0)
  listaDaSemana.forEach((s) => { contagens[(new Date(s.em).getDay() + 6) % 7]++ })
  return contagens
}

// Contagem por dia do mês atual + em que coluna (0 = segunda) o dia 1 cai + qual é o dia de hoje
export function porDiaDoMes(listaDoMes) {
  const agora = new Date()
  const totalDias = new Date(agora.getFullYear(), agora.getMonth() + 1, 0).getDate()
  const contagens = Array(totalDias).fill(0)
  listaDoMes.forEach((s) => { contagens[new Date(s.em).getDate() - 1]++ })
  const deslocamento = (new Date(agora.getFullYear(), agora.getMonth(), 1).getDay() + 6) % 7
  return { contagens, deslocamento, hoje: agora.getDate() }
}

// 45 -> "45 min"; 80 -> "1h 20min"; 120 -> "2h"
export function formatarMinutos(min) {
  if (min < 60) return `${min} min`
  const resto = min % 60
  return `${Math.floor(min / 60)}h${resto ? ` ${resto}min` : ''}`
}
