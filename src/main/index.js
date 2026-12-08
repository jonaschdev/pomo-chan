// =====================================================================
// PROCESSO PRINCIPAL (main)
// Roda em Node.js e tem acesso ao sistema: janelas, arquivos, notificações.
// A interface (React) NÃO acessa isso direto: ela pede através da "ponte"
// definida em src/preload/index.js, e aqui respondemos aos pedidos (IPC).
// =====================================================================
import { app, shell, BrowserWindow, ipcMain, dialog, Notification, Tray, Menu, nativeImage } from 'electron'
import { join, basename } from 'path'
import { promises as fs, readFileSync, writeFileSync, mkdirSync } from 'fs'
import { randomUUID } from 'crypto'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

// Pasta onde o Windows guarda os dados do app (AppData/Roaming/<nome do app>)
const pasta = () => app.getPath('userData')
const arquivoDados = () => join(pasta(), 'dados.json') // configurações, timer e lista de livros
const pastaLivros = () => join(pasta(), 'livros') // cópias dos PDFs adicionados
const idValido = (id) => typeof id === 'string' && /^[\w-]+$/.test(id) // evita caminhos perigosos
const arquivoSom = () => join(pasta(), 'alarme-personalizado') // som de alarme escolhido pela pessoa

// ---- Janela, bandeja do sistema (ícones ocultos perto do relógio) ----
let janelaPrincipal = null
let tray = null
let rotuloTimer = 'Timer' // texto do 1º item do menu da bandeja; o React atualiza a cada segundo
let fecharParaBandeja = false // opção de Ajustes: ao fechar, só esconde a janela
let avisouBandeja = false

// Só deixa UMA cópia do app aberta; abrir de novo traz a janela escondida de volta
const primeiraInstancia = app.requestSingleInstanceLock()
if (!primeiraInstancia) app.quit()
app.on('second-instance', () => mostrarJanela('timer'))

// Mostra a janela (se estava escondida ou minimizada) e, se pedido, troca de aba
function mostrarJanela(aba) {
  if (!janelaPrincipal) return
  if (janelaPrincipal.isMinimized()) janelaPrincipal.restore()
  janelaPrincipal.show()
  janelaPrincipal.focus()
  if (aba) janelaPrincipal.webContents.send('ir-para-aba', aba)
}

// Menu do botão direito no ícone: o timer, os ajustes e (para poder encerrar de verdade) Sair
function montarMenu() {
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: rotuloTimer, click: () => mostrarJanela('timer') },
      { label: 'Ajustes', click: () => mostrarJanela('ajustes') },
      { type: 'separator' },
      { label: 'Sair', click: () => app.quit() }
    ])
  )
}

// Cores da barra de título do Windows (botões minimizar/maximizar/fechar).
// Precisam ser iguais ao --bg do styles.css em cada combinação de tema e estilo.
const CORES = {
  'escuro-glass': { color: '#121214', symbolColor: '#F2F2F4' },
  'escuro-limpo': { color: '#161618', symbolColor: '#F2F2F4' },
  'claro-glass': { color: '#F3F3F6', symbolColor: '#1D1D1F' },
  'claro-limpo': { color: '#EDEDF0', symbolColor: '#1D1D1F' }
}
const corDe = (tema, estilo) =>
  CORES[`${tema === 'claro' ? 'claro' : 'escuro'}-${estilo === 'limpo' ? 'limpo' : 'glass'}`]

function lerDados() {
  try {
    return JSON.parse(readFileSync(arquivoDados(), 'utf-8'))
  } catch {
    return {} // primeira vez que o app abre: ainda não existe arquivo
  }
}

function criarJanela() {
  const cfg = lerDados().config ?? {}
  const cores = corDe(cfg.tema, cfg.estilo) // já abre na cor certa
  const janela = new BrowserWindow({
    width: 1000,
    height: 680,
    minWidth: 820,
    minHeight: 660,
    show: false,
    title: 'Pomo-chan',
    autoHideMenuBar: true,
    backgroundColor: cores.color,
    // Barra de título própria: o Windows desenha só os 3 botões por cima do nosso visual,
    // nas cores do tema. A faixa para arrastar a janela está no CSS (.barra-titulo).
    titleBarStyle: 'hidden',
    titleBarOverlay: { ...cores, height: 36 },
    icon, // ícone da janela e da barra de tarefas (resources/icon.png)
    webPreferences: {
      // Se o caminho do preload for diferente no seu template, copie o do arquivo original.
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      backgroundThrottling: false // não "dorme" quando escondida: timer e alarme continuam certos
    }
  })
  janelaPrincipal = janela
  janela.on('ready-to-show', () => janela.show())
  // Clicou no X: se a opção "Manter na bandeja" estiver ligada, só esconde a janela
  janela.on('close', (e) => {
    if (app.isQuitting || !fecharParaBandeja) return // fecha de verdade
    e.preventDefault()
    janela.hide()
    if (!avisouBandeja) {
      avisouBandeja = true
      new Notification({
        title: 'Pomo-chan',
        body: 'Continua em segundo plano. Clique no ícone perto do relógio para abrir.',
        silent: true
      }).show()
    }
  })
  janela.on('session-end', () => { app.isQuitting = true }) // desligar o Windows não pode ser bloqueado
  // Links externos abrem no navegador, nunca dentro do app
  janela.webContents.setWindowOpenHandler((d) => {
    shell.openExternal(d.url)
    return { action: 'deny' }
  })
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    janela.loadURL(process.env['ELECTRON_RENDERER_URL']) // modo desenvolvimento (npm run dev)
  } else {
    janela.loadFile(join(__dirname, '../renderer/index.html')) // app empacotado
  }
}

app.whenReady().then(() => {
  if (!primeiraInstancia) return // outra cópia já está aberta
  fecharParaBandeja = lerDados().config?.aoFechar === 'bandeja'
  electronApp.setAppUserModelId('com.jonaschdev.pomochan') // igual ao appId do electron-builder.yml
  app.on('browser-window-created', (_, w) => optimizer.watchWindowShortcuts(w))

  // ---- Salvar e ler os dados do app (um arquivo JSON simples) ----
  ipcMain.handle('dados:ler', () => lerDados())
  ipcMain.handle('dados:salvar', (_, dados) => {
    writeFileSync(arquivoDados(), JSON.stringify(dados))
  })

  // ---- Livros (PDF) ----
  // Abre a janela de escolher arquivo, COPIA o PDF para a pasta do app e devolve {id, titulo}
  ipcMain.handle('livros:adicionar', async () => {
    const r = await dialog.showOpenDialog({
      title: 'Escolher PDF',
      properties: ['openFile'],
      filters: [{ name: 'PDF', extensions: ['pdf'] }]
    })
    if (r.canceled) return null
    const origem = r.filePaths[0]
    const id = randomUUID()
    mkdirSync(pastaLivros(), { recursive: true })
    await fs.copyFile(origem, join(pastaLivros(), `${id}.pdf`))
    return { id, titulo: basename(origem).replace(/\.pdf$/i, '') }
  })
  ipcMain.handle('livros:ler', (_, id) =>
    idValido(id) ? fs.readFile(join(pastaLivros(), `${id}.pdf`)) : null
  )
  ipcMain.handle('livros:remover', async (_, id) => {
    if (idValido(id)) await fs.unlink(join(pastaLivros(), `${id}.pdf`)).catch(() => {})
  })

  // ---- Notificação nativa do Windows (silenciosa: o som é tocado pelo app) ----
  ipcMain.handle('notificar', (_, titulo, corpo) => {
    new Notification({ title: titulo, body: corpo, silent: true }).show()
  })

  // ---- Tema: muda as cores da barra de título do Windows junto com o app ----
  ipcMain.handle('tema:definir', (e, tema, estilo) => {
    const janela = BrowserWindow.fromWebContents(e.sender)
    const cores = corDe(tema, estilo)
    if (!janela) return
    try {
      janela.setTitleBarOverlay({ ...cores, height: 36 })
      janela.setBackgroundColor(cores.color)
    } catch {} // em sistemas sem esse recurso, simplesmente ignora
  })

  // ---- Som de alarme personalizado (MP3, WAV, OGG...) ----
  // Copia o arquivo escolhido para a pasta do app (assim funciona mesmo se o original for apagado)
  ipcMain.handle('som:escolher', async () => {
    const r = await dialog.showOpenDialog({
      title: 'Escolher som do alarme',
      properties: ['openFile'],
      filters: [{ name: 'Áudio', extensions: ['mp3', 'wav', 'ogg', 'm4a'] }]
    })
    if (r.canceled) return null
    await fs.copyFile(r.filePaths[0], arquivoSom())
    return { nome: basename(r.filePaths[0]) }
  })
  ipcMain.handle('som:ler', () => fs.readFile(arquivoSom()).catch(() => null))
  ipcMain.handle('som:remover', () => fs.unlink(arquivoSom()).catch(() => {}))

  // ---- Bandeja: o React informa o texto do timer e o que fazer ao fechar ----
  ipcMain.handle('tray:atualizar', (_, texto) => {
    rotuloTimer = String(texto).slice(0, 60)
    if (!tray) return
    tray.setToolTip(`Pomo-chan — ${rotuloTimer}`)
    montarMenu()
  })
  ipcMain.handle('fechar:definir', (_, modo) => {
    fecharParaBandeja = modo === 'bandeja'
  })

  criarJanela()

  tray = new Tray(nativeImage.createFromPath(icon).resize({ width: 16, height: 16 }))
  tray.setToolTip('Pomo-chan')
  montarMenu()
  tray.on('click', () => mostrarJanela()) // clique esquerdo no ícone abre a janela
})

app.on('before-quit', () => {
  app.isQuitting = true // permite fechar de verdade (menu Sair, atualização, etc.)
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
