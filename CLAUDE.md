# Claude Widget — Guia para Claude Code

Este arquivo é o contexto completo do projeto para uso no Claude Code.
Leia inteiro antes de qualquer alteração.

---

## O que é este projeto

Widget flutuante para Windows que executa scripts Python via botões.
Construído com Electron (interface) + Python (scripts de automação).
Sem dependência de Claude API — gratuito após instalação.

---

## Estrutura do projeto

```
widget/
├── app/
│   ├── main.js          ← processo principal Electron + tray + IPC
│   ├── preload.js       ← bridge segura entre renderer e main
│   ├── index.html       ← estrutura HTML do widget
│   ├── renderer.js      ← lógica da interface (botões, resultado, drag)
│   ├── styles.css       ← visual (tema escuro, fonte IBM Plex)
│   ├── tray-icon.png    ← ícone do system tray (16×16)
│   └── icon.ico         ← ícone do executável (256×256, gerado do PNG)
├── scripts/
│   ├── hello_world.py
│   ├── data_hora.py
│   ├── info_sistema.py  ← requer: pip install psutil
│   ├── buscar_editais.py← requer: pip install requests beautifulsoup4
│   └── sites.json       ← 25 universidades para scraping (config-driven)
├── dist/                ← gerado por npm run build (ignorado pelo git)
│   └── Widget-win32-x64/
│       └── Widget.exe
├── tasks.json           ← define os botões do widget (EDITAR AQUI)
├── autostart.js         ← configura autostart Windows Registry
├── autostart-remove.js  ← remove autostart
├── package.json
└── README.md
```

---

## Como adicionar um novo botão

1. Criar o script Python em `scripts/novo_script.py`
2. Adicionar entrada em `tasks.json`:
```json
{
  "label": "Nome do Botão",
  "icon": "🔧",
  "script": "scripts/novo_script.py"
}
```
3. Reiniciar o widget (`npm start`)

---

## Como rodar

```bash
npm install       # apenas na primeira vez
npm start         # inicia o widget
```

---

## Decisões de arquitetura já tomadas

- **Electron** com `frame: false`, `transparent: true`, `alwaysOnTop: true`, `skipTaskbar: true`
- **System tray** configurado — botão ─ oculta (não minimiza), clique no tray mostra/oculta
- **Drag** implementado via IPC (`move-window`) para mover a janela pelo header
- **contextIsolation: true** com preload.js expondo `window.api`
- Scripts Python executados via `child_process.spawn`
- `stdout` do script = conteúdo exibido no painel de resultado
- `stderr` ou código de saída != 0 = exibido como erro em vermelho
- Botão **⎘ copiar** no painel de resultado — copia o texto para clipboard
- **Fonte:** IBM Plex Mono + IBM Plex Sans (Google Fonts)
- **Cores:** tema escuro (`#0e0e0e`), accent amarelo-verde (`#c8f135`)

---

## Estado atual — o que está funcionando

- [x] Widget flutuante, sempre visível, arrastável
- [x] System tray com menu (mostrar/ocultar/fechar)
- [x] Carregamento dinâmico de botões via `tasks.json`
- [x] Execução de scripts Python com exibição de resultado
- [x] Botão copiar resultado para clipboard
- [x] Autostart Windows sem janela CMD — aponta para `electron.exe` diretamente
- [x] Scripts: hello_world, data_hora, info_sistema
- [x] Script: buscar_editais (scraper genérico — 25 universidades, config-driven via sites.json)
- [x] Streaming de stdout em tempo real (linhas aparecem conforme o script imprime)
- [x] Build executável Windows (`npm run build` → `dist/Widget-win32-x64/Widget.exe`)

---

## Pendências e bugs conhecidos

### Bugs corrigidos
- **buscar_editais.py — UnicodeEncodeError com emojis** (✅ corrigido)
  - Causa: stdout do Python no Windows usa CP1252 por padrão, que não suporta emojis
  - Fix: `sys.stdout.reconfigure(encoding='utf-8')` adicionado logo após os imports em `scripts/buscar_editais.py`
  - Path do `sites.json` estava correto — já usava `os.path.dirname(os.path.abspath(__file__))`

### Melhorias planejadas (Fase 4)
- [x] Indicador de progresso em tempo real (streaming de stdout linha a linha)
- [x] Histórico de execuções salvo em `logs/historico.txt`
- [x] Scripts com argumentos — campo `"prompt"` em tasks.json exibe input antes de executar; valor passado como `sys.argv[1]`
- [x] Script de instalação automática (`instalar.bat`) — verifica Node/Python, instala deps, pergunta sobre autostart e se quer abrir o widget

---

## Próximas fases

### Fase 2 — Gmail (pausada, retomar depois)
Requer configuração do Google Cloud Console (OAuth2).
Scripts planejados: contar emails hoje, listar não lidos, emails importantes.
Arquivos necessários: `scripts/gmail_auth.py`, `scripts/contar_emails.py`, `scripts/credentials.json`

### Fase 3 — Notion
Requer token de integração do Notion.
Scripts planejados: tarefas do dia, tarefas em aberto, adicionar tarefa.
Biblioteca: `pip install notion-client`

---

## Convenções do projeto

- Scripts Python devem usar `print()` para output — tudo que vai ao stdout aparece no widget
- Erros devem ir para `sys.stderr` ou retornar código de saída 1
- Emojis nos prints são bem-vindos — mas **todo script que usa emoji deve ter `sys.stdout.reconfigure(encoding='utf-8')`** logo após os imports (obrigatório no Windows/CP1252)
- `sites.json` dentro de `scripts/` é carregado com path relativo ao script (`os.path.dirname(__file__)`)
- Nunca usar `input()` nos scripts — o widget não tem stdin interativo

---

## Dependências Python instaladas

```
psutil              # info_sistema.py
requests            # buscar_editais.py
beautifulsoup4      # buscar_editais.py
```

## Dependências Node.js (devDependencies)

```
electron            # runtime do app
electron-builder    # gerador de instalador (requer Developer Mode no Windows)
@electron/packager  # gerador de portátil (sem restrições)
```

---

## Comandos úteis

```bash
# Rodar widget em modo dev
npm start

# Gerar executável portátil (dist/Widget-win32-x64/Widget.exe)
npm run build

# Gerar instalador .exe (requer Developer Mode ativado no Windows)
npm run build-installer

# Testar script isolado
python scripts/buscar_editais.py
python scripts/info_sistema.py

# Configurar autostart (sem janela CMD)
node autostart.js

# Remover autostart
node autostart-remove.js
```

## Notas de build

- `npm run build` usa `@electron/packager` — gera pasta com `Widget.exe`, sem requisitos especiais
- `npm run build-installer` usa `electron-builder` — gera `.exe` instalador, mas requer **Developer Mode** ativado no Windows (Configurações → Sistema → Para Desenvolvedores)
- O ícone `app/icon.ico` é gerado do `app/tray-icon.png` (16×16 upscalado para 256×256) — substituir por um ICO nativo para melhor qualidade
- `dist/` é ignorado pelo git — rodar `npm run build` sempre que precisar do executável atualizado

---

## Contexto do usuário

- Sistema: Windows
- Nível técnico: consegue seguir tutoriais técnicos
- Objetivo: automatizar tarefas rotineiras e pesquisas programadas
- Caso de uso principal atual: monitorar editais de segunda graduação e transferência em universidades públicas de SP
