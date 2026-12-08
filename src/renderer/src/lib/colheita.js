// =====================================================================
// COLHEITA — tomates, moedas e a sequência de dias estudando ("fogo").
//
// Regras:
//  • Cada sprint (tempo de estudo concluído) = 1 tomate colhido.
//  • 1 minuto de estudo = 1 moeda (45 min = 45 moedas). As moedas só acumulam por enquanto;
//    no futuro serão gastas para decorar o quarto, no Cozy.
//  • Um dia "conta" se teve pelo menos 1 sprint. Dias seguidos formam a sequência.
//  • Se a pessoa deixa um dia inteiro sem estudar, a sequência zera e o mascote fica triste.
// Os dados ficam em { tomates, moedas, dias }, onde dias é uma lista de textos "2026-11-11".
// =====================================================================

// "2026-11-11" a partir de um momento em milissegundos (no fuso do computador)
const chave = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const chaveDoDia = (ms) => chave(new Date(ms))

// Se ainda não existe colheita salva (versão anterior), cria a partir das sprints que já havia
export function colheitaInicial(sprints) {
  return {
    tomates: sprints.length,
    moedas: sprints.reduce((total, s) => total + s.minutos, 0),
    dias: [...new Set(sprints.map((s) => chaveDoDia(s.em)))]
  }
}

// Sequência atual de dias seguidos. Se hoje ainda não teve sprint, a sequência continua
// "viva" contando de ontem (a pessoa ainda tem o dia de hoje para manter o fogo aceso).
export function sequencia(dias) {
  const conjunto = new Set(dias)
  const hoje = new Date()
  const hojeEstudou = conjunto.has(chave(hoje))
  const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  if (!hojeEstudou) d.setDate(d.getDate() - 1)
  let n = 0
  while (conjunto.has(chave(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return {
    n, // dias seguidos
    hojeEstudou,
    emRisco: !hojeEstudou && n > 0, // estudou ontem, mas hoje ainda não
    quebrou: !hojeEstudou && n === 0 && dias.length > 0 // já estudou antes, mas passou um dia em branco
  }
}

// Maior sequência de todos os tempos
export function melhorSequencia(dias) {
  const numeros = [...new Set(dias)]
    .map((k) => { const [a, m, d] = k.split('-').map(Number); return Date.UTC(a, m - 1, d) / 86400000 })
    .sort((x, y) => x - y)
  let melhor = 0
  let atual = 0
  numeros.forEach((n, i) => {
    atual = i > 0 && n - numeros[i - 1] === 1 ? atual + 1 : 1
    melhor = Math.max(melhor, atual)
  })
  return melhor
}

// Quanto o fogo cresce: 0 = apagado, 1 a 5 = cada vez maior e mais brilhante
export function nivelDoFogo(n) {
  if (n <= 0) return 0
  if (n < 3) return 1
  if (n < 7) return 2
  if (n < 14) return 3
  if (n < 30) return 4
  return 5
}

// Expressão do mascote: 'foco' | 'feliz' | 'triste' | 'sono' | 'neutro'
export function humorDoMascote(timer, seq) {
  if (timer.status === 'rodando') return timer.fase === 'estudo' ? 'foco' : 'feliz'
  if (seq.quebrou) return 'triste'
  if (seq.hojeEstudou) return 'feliz'
  if (timer.status === 'pausado') return 'neutro'
  return 'sono'
}

export function mensagemDoMascote(humor, seq) {
  if (humor === 'triste') return 'Pomo-chan está fraquinho... Estude hoje para animar ele!'
  if (humor === 'foco') return 'Pomo-chan está concentrado com você.'
  if (seq.emRisco) return `Estude hoje para manter o fogo aceso (${seq.n} ${seq.n === 1 ? 'dia' : 'dias'}).`
  if (humor === 'feliz') return seq.n >= 3 ? `Pomo-chan está radiante! ${seq.n} dias seguidos.` : 'Pomo-chan está feliz! Boa!'
  return 'Pomo-chan está esperando você começar.'
}
