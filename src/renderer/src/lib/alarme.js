// =====================================================================
// ALARME — sons gerados por código (Web Audio API), sem arquivos de áudio.
// Cada som é feito de "tons": ondas senoidais que começam suaves e vão
// sumindo aos poucos (decaimento), o que dá um timbre calmo de sino.
// =====================================================================
export const LISTA_SONS = [
  { id: 'sino', nome: 'Sino suave' },
  { id: 'marimba', nome: 'Marimba' },
  { id: 'gota', nome: 'Gota de água' }
]

let ctx // contexto de áudio, criado só na primeira vez que precisamos

// Toca uma nota: frequência (Hz), quando começa, quanto dura e o volume (0 a 1)
function tom(freq, inicio, duracao, volume) {
  const osc = ctx.createOscillator()
  const ganho = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  ganho.gain.setValueAtTime(0.0001, inicio)
  ganho.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), inicio + 0.02) // ataque suave
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao) // some devagar
  osc.connect(ganho).connect(ctx.destination)
  osc.start(inicio)
  osc.stop(inicio + duracao + 0.05)
}

// ---- Som personalizado: o arquivo escolhido em Ajustes, decodificado uma vez e guardado ----
let bufPersonalizado = null
export function limparSomPersonalizado() {
  bufPersonalizado = null // chame ao trocar ou remover o arquivo
}
async function tocarPersonalizado(volume) {
  ctx = ctx || new AudioContext()
  ctx.resume()
  if (!bufPersonalizado) {
    const bytes = await window.api.lerSom()
    if (!bytes) return false
    const dados = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    bufPersonalizado = await ctx.decodeAudioData(dados)
  }
  const fonte = ctx.createBufferSource()
  const ganho = ctx.createGain()
  fonte.buffer = bufPersonalizado
  ganho.gain.value = volume
  fonte.connect(ganho).connect(ctx.destination)
  fonte.start()
  fonte.stop(ctx.currentTime + 20) // toca no máximo 20 segundos
  return true
}

export async function tocarAlarme(som = 'sino', volume = 0.6) {
  if (som === 'personalizado') {
    try {
      if (await tocarPersonalizado(volume)) return
    } catch {} // arquivo sumiu ou inválido: cai no som padrão abaixo
    som = 'sino'
  }
  ctx = ctx || new AudioContext()
  ctx.resume()
  const t = ctx.currentTime + 0.05
  if (som === 'sino') {
    // duas notas (Dó e Sol) com harmônicos, cada uma ressoando por vários segundos
    tom(523.25, t, 3.5, volume * 0.5)
    tom(1046.5, t, 2.5, volume * 0.2)
    tom(783.99, t + 0.9, 3.5, volume * 0.45)
    tom(1567.98, t + 0.9, 2.2, volume * 0.15)
  } else if (som === 'marimba') {
    // três notas curtas subindo (Dó, Mi, Sol)
    ;[523.25, 659.25, 783.99].forEach((f, i) => tom(f, t + i * 0.28, 0.9, volume * 0.5))
  } else {
    // gota: um tom que cai rapidamente de agudo para médio
    const osc = ctx.createOscillator()
    const ganho = ctx.createGain()
    osc.frequency.setValueAtTime(1100, t)
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.25)
    ganho.gain.setValueAtTime(Math.max(volume * 0.5, 0.0002), t)
    ganho.gain.exponentialRampToValueAtTime(0.0001, t + 0.9)
    osc.connect(ganho).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 1)
  }
}
