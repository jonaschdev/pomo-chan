import { INFO } from '../lib/info'

import Tomate from './Tomate'

// Barra lateral. Recebe por props qual aba está ativa e a função para trocá-la.
const ABAS = [
  { id: 'timer', nome: 'Timer' },
  { id: 'sprints', nome: 'Sprints' },
  { id: 'livros', nome: 'Livros' },
  { id: 'cozy', nome: 'Cozy' },
  { id: 'ajustes', nome: 'Ajustes' },
  { id: 'sobre', nome: 'Sobre' }
]

export default function Sidebar({ aba, setAba }) {
  return (
    <nav className="painel sidebar">
      <div className="marca"><Tomate size={18} /> {INFO.nome}</div>
      {/* .map() cria um botão para cada item da lista; "key" ajuda o React a identificar cada um */}
      {ABAS.map((a) => (
        <button
          key={a.id}
          className={'navbtn' + (aba === a.id ? ' ativo' : '')}
          onClick={() => setAba(a.id)}
        >
          {a.nome}
        </button>
      ))}
    </nav>
  )
}
