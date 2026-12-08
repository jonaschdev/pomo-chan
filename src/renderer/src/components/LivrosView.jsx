// Biblioteca de livros: lista os PDFs adicionados e abre o leitor.
import { useCallback, useState } from 'react'
import PdfReader from './PdfReader'

export default function LivrosView({ livros, setLivros }) {
  const [abertoId, setAbertoId] = useState(null) // qual livro está aberto (null = mostrando a lista)

  // Pede ao processo main para abrir o seletor de arquivos e copiar o PDF
  const adicionar = async () => {
    const novo = await window.api.adicionarLivro()
    if (novo) setLivros((l) => [...l, { ...novo, pagina: 1, total: null }])
  }
  const remover = async (id) => {
    if (!window.confirm('Remover este livro da biblioteca?')) return
    await window.api.removerLivro(id)
    setLivros((l) => l.filter((x) => x.id !== id))
  }
  // O leitor chama isto ao mudar de página; guardamos a página e o total no livro.
  // useCallback mantém a mesma função entre redesenhos (evita efeitos repetidos no leitor).
  const salvarProgresso = useCallback(
    (id, pagina, total) => setLivros((l) => l.map((x) => (x.id === id ? { ...x, pagina, total } : x))),
    [setLivros]
  )

  const aberto = livros.find((l) => l.id === abertoId)
  if (aberto) {
    return <PdfReader livro={aberto} onVoltar={() => setAbertoId(null)} onProgresso={salvarProgresso} />
  }

  return (
    <div className="entrada">
      <h1 className="h1">Livros</h1>
      <div className="grade">
        <button className="livro" onClick={adicionar}>
          <div className="capa capa-add">+</div>
          <div className="livro-nome">Adicionar PDF</div>
        </button>
        {livros.map((l) => (
          <div className="livro" key={l.id}>
            <button className="livro-abrir" onClick={() => setAbertoId(l.id)}>
              <div className="capa">{l.titulo}</div>
              <div className="livro-info">
                {l.total ? `pág. ${l.pagina} de ${l.total}` : 'Ainda não aberto'}
              </div>
            </button>
            <button className="link" onClick={() => remover(l.id)}>Remover</button>
          </div>
        ))}
      </div>
      {livros.length === 0 && <p className="dica">Adicione um PDF para ler dentro do app.</p>}
    </div>
  )
}
