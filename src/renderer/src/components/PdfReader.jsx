// Leitor de PDF usando a biblioteca pdf.js. Desenha UMA página por vez num <canvas>.
import { useEffect, useRef, useState } from 'react'
import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url' // o "?url" pede só o endereço do arquivo
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl // o pdf.js processa o PDF em segundo plano (worker)

export default function PdfReader({ livro, onVoltar, onProgresso }) {
  const canvasRef = useRef(null) // useRef guarda uma referência ao elemento <canvas> da tela
  const [pdf, setPdf] = useState(null)
  const [pagina, setPagina] = useState(livro.pagina || 1) // começa de onde parou
  const [erro, setErro] = useState('')

  // 1) Carrega o arquivo quando o leitor abre
  useEffect(() => {
    let ativo = true // evita atualizar a tela se o leitor já foi fechado
    ;(async () => {
      try {
        const bytes = await window.api.lerLivro(livro.id)
        const doc = await pdfjs.getDocument({ data: bytes }).promise
        if (ativo) setPdf(doc)
      } catch {
        if (ativo) setErro('Não foi possível abrir este PDF.')
      }
    })()
    return () => { ativo = false }
  }, [livro.id])

  // 2) Desenha a página sempre que o número da página muda
  useEffect(() => {
    if (!pdf) return
    const p = Math.min(Math.max(1, pagina), pdf.numPages)
    let tarefa
    let cancelado = false
    pdf.getPage(p).then((pg) => {
      const canvas = canvasRef.current
      if (cancelado || !canvas) return
      const vp = pg.getViewport({ scale: 1.5 * (window.devicePixelRatio || 1) })
      canvas.width = vp.width
      canvas.height = vp.height
      tarefa = pg.render({ canvasContext: canvas.getContext('2d'), viewport: vp })
      return tarefa.promise
    }).catch(() => {}) // erro de "render cancelado" é normal ao virar a página rápido
    onProgresso(livro.id, p, pdf.numPages) // salva a página atual
    return () => { cancelado = true; tarefa?.cancel() }
  }, [pdf, pagina, livro.id, onProgresso])

  const total = pdf?.numPages ?? 1
  const irPara = (n) => setPagina(Math.min(Math.max(1, n || 1), total))

  // 3) Setas do teclado viram a página
  useEffect(() => {
    const aoTecla = (e) => {
      if (e.target.tagName === 'INPUT') return
      if (e.key === 'ArrowRight') setPagina((p) => Math.min(p + 1, total))
      if (e.key === 'ArrowLeft') setPagina((p) => Math.max(p - 1, 1))
    }
    window.addEventListener('keydown', aoTecla)
    return () => window.removeEventListener('keydown', aoTecla)
  }, [total])

  return (
    <div className="leitor">
      <div className="barra">
        <button className="vidro btn-vidro" onClick={onVoltar}>Voltar</button>
        <span className="leitor-titulo">{livro.titulo}</span>
        <button className="passo" aria-label="Página anterior" disabled={pagina <= 1} onClick={() => irPara(pagina - 1)}>‹</button>
        <input className="campo-pagina" type="number" min="1" max={total} value={pagina}
          aria-label="Número da página" onChange={(e) => irPara(Number(e.target.value))} />
        <span className="dica">de {total}</span>
        <button className="passo" aria-label="Próxima página" disabled={pagina >= total} onClick={() => irPara(pagina + 1)}>›</button>
      </div>
      {erro ? <p className="dica">{erro}</p> : <div className="pagina"><canvas ref={canvasRef} /></div>}
    </div>
  )
}
