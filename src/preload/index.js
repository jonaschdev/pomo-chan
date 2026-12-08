// =====================================================================
// PRELOAD — a "ponte" segura entre a interface (React) e o processo main.
// Tudo que está em `api` vira `window.api` dentro do React.
// Cada função só envia um pedido (invoke) com o nome do canal; quem
// responde é o ipcMain em src/main/index.js.
// =====================================================================
import { contextBridge, ipcRenderer } from 'electron'

const api = {
  lerDados: () => ipcRenderer.invoke('dados:ler'),
  salvarDados: (dados) => ipcRenderer.invoke('dados:salvar', dados),
  adicionarLivro: () => ipcRenderer.invoke('livros:adicionar'),
  lerLivro: (id) => ipcRenderer.invoke('livros:ler', id),
  removerLivro: (id) => ipcRenderer.invoke('livros:remover', id),
  notificar: (titulo, corpo) => ipcRenderer.invoke('notificar', titulo, corpo),
  definirTema: (tema, estilo) => ipcRenderer.invoke('tema:definir', tema, estilo),
  escolherSom: () => ipcRenderer.invoke('som:escolher'),
  lerSom: () => ipcRenderer.invoke('som:ler'),
  removerSom: () => ipcRenderer.invoke('som:remover'),
  atualizarTray: (texto) => ipcRenderer.invoke('tray:atualizar', texto),
  definirAoFechar: (modo) => ipcRenderer.invoke('fechar:definir', modo),
  // O main pede para trocar de aba (ex.: clique em "Ajustes" no menu da bandeja). Devolve a função de cancelar.
  aoIrParaAba: (callback) => {
    const ouvir = (_, aba) => callback(aba)
    ipcRenderer.on('ir-para-aba', ouvir)
    return () => ipcRenderer.removeListener('ir-para-aba', ouvir)
  }
}

contextBridge.exposeInMainWorld('api', api)
