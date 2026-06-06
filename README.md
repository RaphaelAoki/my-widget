# Claude Widget — Guia de Instalação

Widget flutuante para Windows que executa scripts Python via botões.

---

## Uso rápido (executável)

Se você já tem o `Widget.exe` em mãos (pasta `dist/Widget-win32-x64/`):

1. Instale o **Python 3.9+** com "Add Python to PATH" marcado
2. Instale as dependências Python:
   ```
   pip install psutil requests beautifulsoup4
   ```
3. Execute `Widget.exe` diretamente — sem precisar de Node.js

> Para gerar o `.exe` a partir do código-fonte, veja a seção **Build** abaixo.

---

## Instalação para desenvolvimento

### Pré-requisitos

1. **Node.js** (versão 18 ou superior) — [nodejs.org](https://nodejs.org)
2. **Python** (versão 3.9 ou superior) — [python.org/downloads](https://python.org/downloads)
   - **IMPORTANTE:** marcar **"Add Python to PATH"** na instalação

### Passos

```bash
# 1. Instalar dependências Node.js
npm install

# 2. Instalar dependências Python
pip install psutil requests beautifulsoup4

# 3. Rodar o widget
npm start
```

---

## Autostart com Windows (sem janela CMD)

```bash
# Ativar
node autostart.js

# Remover
node autostart-remove.js
```

---

## Build — gerar Widget.exe

```bash
npm run build
```

Gera `dist/Widget-win32-x64/Widget.exe`. Não requer instalação — basta copiar a pasta.

> Para gerar um **instalador** `.exe` com botão "Avançar/Instalar":
> ative o **Developer Mode** no Windows (Configurações → Sistema → Para Desenvolvedores) e rode `npm run build-installer`.

---

## Adicionar novos botões

### 1. Crie o script Python

Crie um arquivo `.py` na pasta `scripts/`:

```python
import sys
sys.stdout.reconfigure(encoding='utf-8')

print("Meu script funcionando!")
```

### 2. Adicione ao tasks.json

```json
{
  "label": "Meu Script",
  "icon": "🔧",
  "script": "scripts/meu_script.py"
}
```

### 3. Reinicie o widget

Feche e abra novamente. O novo botão aparecerá automaticamente.

---

## Ícones sugeridos

| Categoria | Ícones |
|-----------|--------|
| Email     | 📧 📨 📬 |
| Tarefas   | 📋 ✅ 📌 |
| Sistema   | 💻 🖥️ ⚙️ |
| Arquivos  | 📁 📂 🗂️ |
| Tempo     | 🕐 📅 ⏰ |
| Dados     | 📊 📈 🔍 |

---

## Estrutura do projeto

```
widget/
├── app/
│   ├── main.js          ← processo principal do Electron
│   ├── preload.js       ← bridge de segurança
│   ├── index.html       ← interface visual
│   ├── renderer.js      ← lógica da interface
│   ├── styles.css       ← aparência
│   ├── tray-icon.png    ← ícone do system tray
│   └── icon.ico         ← ícone do executável
├── scripts/
│   ├── hello_world.py
│   ├── data_hora.py
│   ├── info_sistema.py  ← requer psutil
│   ├── buscar_editais.py← requer requests, beautifulsoup4
│   └── sites.json       ← 25 universidades configuradas
├── dist/                ← gerado por npm run build
│   └── Widget-win32-x64/
│       └── Widget.exe
├── tasks.json           ← definição dos botões
├── autostart.js         ← configura autostart Windows
├── autostart-remove.js  ← remove autostart
└── package.json
```

---

## Problemas comuns

**"Python não encontrado"**
→ Reinstale o Python marcando "Add Python to PATH"
→ Reinicie o terminal após a instalação

**"npm não é reconhecido"**
→ Reinstale o Node.js e reinicie o terminal

**O widget não aparece**
→ Verifique se o terminal não está mostrando erros
→ Tente `npm start` novamente

**Script retorna erro**
→ Teste o script diretamente: `python scripts/nome.py`
→ Veja a mensagem de erro exibida no painel do widget

---

## Próximas fases

- **Fase 2:** Scripts de Gmail (contar emails, listar não lidos)
- **Fase 3:** Scripts de Notion (tarefas do dia, adicionar tarefa)
