# Claude Widget — Guia de Instalação

Widget flutuante para Windows que executa scripts Python via botões.

---

## Pré-requisitos

Antes de começar, instale:

1. **Node.js** (versão 18 ou superior)
   - Baixe em: https://nodejs.org
   - Escolha a versão LTS
   - Durante a instalação, mantenha todas as opções padrão

2. **Python** (versão 3.9 ou superior)
   - Baixe em: https://python.org/downloads
   - **IMPORTANTE:** Na tela de instalação, marque **"Add Python to PATH"**

---

## Instalação

### Passo 1 — Extrair o projeto

Extraia o arquivo `.zip` em uma pasta permanente.  
Exemplo: `C:\Users\SeuNome\widget\`

> ⚠️ Não coloque em uma pasta temporária — o widget vai rodar daqui.

---

### Passo 2 — Abrir o terminal na pasta

1. Abra a pasta do projeto no Explorer
2. Clique na barra de endereço do Explorer
3. Digite `cmd` e pressione Enter
4. Um terminal abrirá já na pasta correta

---

### Passo 3 — Instalar dependências do Node.js

No terminal, execute:

```
npm install
```

Aguarde o download do Electron (pode demorar 1-2 minutos).

---

### Passo 4 — Instalar dependências Python (para script de info do sistema)

```
pip install psutil
```

---

### Passo 5 — Rodar o widget

```
npm start
```

O widget deve aparecer no canto inferior direito da tela.

---

### Passo 6 — Configurar autostart (opcional)

Para o widget iniciar automaticamente com o Windows:

```
node autostart.js
```

Para remover o autostart:

```
node autostart-remove.js
```

---

## Adicionar novos botões

### 1. Crie o script Python

Crie um arquivo `.py` na pasta `scripts/`.  
Exemplo: `scripts/meu_script.py`

```python
print("Meu script funcionando!")
```

### 2. Adicione ao tasks.json

Abra o arquivo `tasks.json` e adicione uma entrada:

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
│   └── styles.css       ← aparência
├── scripts/
│   ├── hello_world.py
│   ├── data_hora.py
│   └── info_sistema.py
├── tasks.json           ← definição dos botões
├── autostart.js         ← configura autostart Windows
├── autostart-remove.js  ← remove autostart
├── package.json
└── README.md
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
→ Teste o script diretamente no terminal: `python scripts/nome.py`  
→ Veja a mensagem de erro exibida no painel do widget

---

## Próximas fases

- **Fase 2:** Scripts de Gmail (contar emails, listar não lidos)
- **Fase 3:** Scripts de Notion (tarefas do dia, adicionar tarefa)
- **Fase 4:** Histórico de execuções, system tray, scripts com argumentos
