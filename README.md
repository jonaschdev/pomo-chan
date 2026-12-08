# Pomo-chan — Pomodoro para estudantes (Electron + React)

Timer de estudo e pausa, leitor de PDF e visual Liquid Glass (tema claro/escuro).
Tudo que você configura, o estado do timer e os livros ficam salvos automaticamente.

## 1. Como usar este projeto (já vem completo)

1. Extraia o zip e abra a pasta `pomo-chan`. Precisa ter o **Node.js** instalado (versão LTS, em nodejs.org).
2. Dê dois cliques em **`INSTALAR.bat`** (só na primeira vez; precisa de internet).
3. Dê dois cliques em **`INICIAR.bat`** para abrir o app em modo de desenvolvimento.
4. Para gerar o instalador `.exe`: dois cliques em **`GERAR-EXE.bat`**. O arquivo sai na pasta `dist`.

Pelo terminal, os mesmos passos são `npm install ...` (veja o INSTALAR.bat), `npm run dev` e `npm run build:win`.

## 2. Mapa do projeto

```
src/
  main/index.js         Processo principal: janela, salvar dados, copiar PDFs, notificações
  preload/index.js      Ponte segura: expõe window.api para o React
  renderer/
    index.html          Página base (+ política de segurança)
    src/
      main.jsx          Liga o React ao index.html
      App.jsx           Componente raiz: carrega/salva dados, escolhe a tela
      styles.css        Visual (variáveis de tema + efeito vidro)
      hooks/useTimer.js Lógica do cronômetro
      lib/alarme.js     Sons do alarme (gerados por código)
      lib/paleta.js     Cores de destaque que a pessoa pode escolher
      lib/info.js       Versão do app e links da aba Sobre (mude a versão aqui)
      lib/tempo.js      Formata milissegundos como mm:ss
      lib/sprints.js    Conta e agrupa as sprints por dia, semana e mês
      lib/colheita.js   Tomates, moedas (1 por minuto), sequência de dias (fogo) e humor do mascote
      components/       Telas e peças: Sidebar, TimerView, Anel, LivrosView, PdfReader, AjustesView, CozyView, Cobrinha, SobreView, SprintsView, MiniTimer, Mascote, TomateFogo, Moeda, BotaoTema
```

## 3. Como os dados fluem

```
Você clica → componente chama setConfig/setTimer (muda o estado no App)
          → React redesenha a tela
          → useEffect do App chama window.api.salvarDados(...)
          → preload envia ao main → main grava dados.json em AppData
Ao abrir o app: App chama window.api.lerDados() e preenche o estado.
```

## 4. Conceitos de React que aparecem no código

- **Componente**: função que devolve JSX (HTML dentro do JavaScript). Ex.: `Sidebar`.
- **props**: dados que o pai passa ao filho: `<Sidebar aba={aba} setAba={setAba} />`.
- **useState**: cria um dado que, ao mudar, redesenha a tela.
- **useEffect**: roda código quando o componente aparece ou quando algo da lista `[...]` muda; pode devolver uma função de limpeza.
- **useRef**: guarda uma referência (ex.: o `<canvas>`) ou um valor que não redesenha a tela.
- **useCallback**: mantém a mesma função entre redesenhos.
- **Hook próprio**: `useTimer` agrupa a lógica do cronômetro para a tela ficar simples.
- **Lista com `.map()` e `key`**: um item de tela por elemento da lista.

Sugestão para estudar: comece por `Sidebar.jsx`, depois `AjustesView.jsx`, depois `TimerView.jsx` e `useTimer.js`.

## 5. Como o timer funciona

Guardamos **quando** o timer termina (`endsAt`), não contamos segundos. Ao reabrir o app,
o tempo restante é recalculado e continua certo. Fluxo: Iniciar → (alarme) → "Começar pausa"
→ (alarme) → "Voltar ao estudo". A setinha → pula direto para a próxima fase.

## 6. Gerar o instalador (.exe) para o Windows

Veja o passo a passo completo na conversa; o resumo:

1. `package.json`: troque `name` por `pomo-chan`, e preencha `description`, `author` e `version` (ex.: `1.0.0`).
2. `electron-builder.yml`: `appId: com.jonaschdev.pomochan`, `productName: Pomo-chan`, `win.executableName: Pomo-chan` e, em `nsis`, `oneClick: true`, `createDesktopShortcut: always`, `shortcutName: Pomo-chan`.
3. Ícone: coloque `build/icon.ico` (256x256) e `resources/icon.png`.
4. Rode `npm run build:win`. O instalador aparece em `dist/`.

## 7. Ícones (tomate)

`resources/icon.png` (janela, bandeja) e `build/icon.ico` (instalador e atalho) já vêm com o tomate
minimalista. Copie as duas pastas, `resources` e `build`, para a raiz do projeto, por cima das originais.
O tomate dentro do app é o componente `Tomate.jsx` (traço, sem cor própria).

## 8. Ideias para as próximas versões

Cor de destaque personalizada, busca de livros (Open Library, Domínio Público), mini janela
flutuante, atalho global, ícone na bandeja, ciclos automáticos.
