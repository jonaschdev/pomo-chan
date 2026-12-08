// =====================================================================
// PALETA — as cores de destaque que a pessoa pode escolher em Ajustes.
// Cada cor tem duas versões: uma mais clara para o tema escuro e uma mais
// escura para o tema claro, para o texto do botão continuar legível.
// O App.jsx grava a cor escolhida nas variáveis CSS --destaque e --destaque-texto.
// Para adicionar uma cor nova, basta incluir uma linha na lista.
// =====================================================================
export const PALETA = [
  { id: 'neutro', nome: 'Neutro', escuro: '#F2F2F4', claro: '#1D1D1F' },
  { id: 'lilas', nome: 'Lilás', escuro: '#8E7CFF', claro: '#6A55E8' },
  { id: 'laranja', nome: 'Laranja', escuro: '#FF8A1F', claro: '#BF4A05' },
  { id: 'menta', nome: 'Menta', escuro: '#5CC8A8', claro: '#1A7A5C' },
  { id: 'rosa', nome: 'Rosa', escuro: '#FF6B8B', claro: '#D6325A' },
  { id: 'ceu', nome: 'Céu', escuro: '#6FB1FF', claro: '#2468C4' },
  { id: 'areia', nome: 'Areia', escuro: '#E9D58B', claro: '#86690F' }
]

// Devolve a cor certa para o tema atual e a cor do texto que fica em cima dela
export function corDestaque(id, tema) {
  const c = PALETA.find((p) => p.id === id) ?? PALETA[0]
  const escuro = tema !== 'claro'
  return { cor: escuro ? c.escuro : c.claro, texto: escuro ? '#1A1A1C' : '#FFFFFF' }
}
