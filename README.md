<div align="center">

<img src="build/icon-512.png" alt="Zeus IDE" width="96" />

# Zeus IDE

**Editor de código desktop, leve e open source, com Monaco Editor e terminal nativo integrado.**

[![Release](https://img.shields.io/github/v/release/CodigoRoxo/ZeusIDE?color=9333ea)](https://github.com/CodigoRoxo/ZeusIDE/releases/latest)
[![CI](https://github.com/CodigoRoxo/ZeusIDE/actions/workflows/ci.yml/badge.svg)](https://github.com/CodigoRoxo/ZeusIDE/actions/workflows/ci.yml)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-9333ea)](LICENSE)
[![YouTube](https://img.shields.io/badge/YouTube-C%C3%B3digo%20Roxo-red?logo=youtube)](https://www.youtube.com/@codigoroxo)

[**⬇ Baixar para Windows**](https://github.com/CodigoRoxo/ZeusIDE/releases/latest) · [Reportar bug](https://github.com/CodigoRoxo/ZeusIDE/issues/new?template=bug.yml) · [Sugerir recurso](https://github.com/CodigoRoxo/ZeusIDE/issues/new?template=feature.yml)

</div>

<p align="center">
  <img src="docs/screenshot-editor.png" alt="Zeus IDE com editor e terminal integrado" width="900" />
</p>

## Download

Na página de [Releases](https://github.com/CodigoRoxo/ZeusIDE/releases/latest), baixe o **`ZeusIDE-Setup-x.y.z.exe`**: instalador com atalhos no menu Iniciar que **recebe atualizações automáticas**.

> **Procurando a versão portátil?** A partir da 0.5.0 o Zeus é distribuído só como instalador. A versão portátil não recebia atualizações automáticas e abria mais devagar (extraía o app inteiro a cada execução). Quem usa o `ZeusIDE-Portable-0.3.0.exe` pode continuar usando, mas ele não será mais atualizado: instale o `ZeusIDE-Setup` para receber as novidades.

> **Aviso do Windows SmartScreen:** o executável ainda não é assinado digitalmente, então o Windows pode mostrar "O Windows protegeu o computador". Clique em **Mais informações → Executar assim mesmo**. O código-fonte completo está neste repositório, e você pode compilar o seu próprio executável (veja abaixo).

## Recursos

<p align="center">
  <img src="docs/screenshot-split.png" alt="Editor dividido com index.html e index.css lado a lado, tema de ícones Material" width="900" />
  <br /><sub>Editor dividido (<b>Ctrl+\</b>) com o tema de ícones Material</sub>
</p>

<table>
  <tr>
    <td align="center"><img src="docs/screenshot-quick-open.png" alt="Busca de arquivos com Ctrl+P" /><br /><sub><b>Ctrl+P</b>: busca de arquivos</sub></td>
    <td align="center"><img src="docs/screenshot-commands.png" alt="Paleta de comandos com Ctrl+Shift+P" /><br /><sub><b>Ctrl+Shift+P</b>: paleta de comandos</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshot-light.png" alt="Tema claro" /><br /><sub>Tema claro</sub></td>
    <td align="center"><img src="docs/screenshot-welcome.png" alt="Tela inicial" /><br /><sub>Tela inicial</sub></td>
  </tr>
</table>

- **Explorador de arquivos**
  - Abre pastas pelo diálogo nativo do Windows, e a barra lateral tem largura ajustável.
  - Ao abrir a IDE, a sessão é restaurada: última pasta, pastas expandidas e abas abertas.
  - Atualiza sozinho quando arquivos mudam fora da IDE (git, npm, outros editores).
  - Cria, renomeia e exclui itens direto na árvore. Itens excluídos vão para a **Lixeira**.
- **Editor (Monaco, o mesmo do VS Code)**
  - Destaque de sintaxe para dezenas de linguagens, 100% offline.
  - Temas escuro e claro próprios, minimapa, dobra de código e colorização de colchetes.
  - Proteção contra abrir binários ou arquivos muito grandes (acima de 5 MB) por engano.
- **Paleta de comandos**
  - `Ctrl+P` busca qualquer arquivo do projeto por nome (busca fuzzy).
  - `Ctrl+Shift+P` (ou `>` na busca) lista os comandos da IDE.
- **Editor dividido**
  - Dois arquivos lado a lado (ex.: `index.html` e `style.css`), cada lado com suas próprias abas.
  - `Ctrl+\` divide o editor. **Ctrl+clique** no explorador (ou `Ctrl+Enter` no `Ctrl+P`) abre o arquivo do outro lado.
  - Arraste abas entre os lados, ou para a metade direita do editor para dividir. Também dá para reordenar arrastando.
  - O mesmo arquivo aberto nos dois lados fica sincronizado. O divisor é redimensionável (duplo clique centraliza).
  - `Ctrl+1` / `Ctrl+2` alternam entre os lados, e a divisão é lembrada ao reabrir a IDE.
- **Zoom e modo apresentação** (ótimo para gravar aulas)
  - `Ctrl+=` / `Ctrl+-` / `Ctrl+0` aumentam, diminuem e restauram o zoom da interface inteira (editor, terminal, explorador).
  - `Ctrl+roda do mouse` sobre o código muda só a fonte do editor.
  - **Modo apresentação** (botão na barra de título ou paleta de comandos): zoom de 150% e minimapa escondido. Desligar volta como estava.
  - Zoom, fonte e modo apresentação ficam salvos entre sessões, e o zoom atual aparece na barra de status.
- **Temas de ícones**
  - **Zeus** (padrão) ou **[Material](https://github.com/material-extensions/vscode-material-icon-theme)**, o tema popular do VS Code, com ícones específicos para mais de mil tipos de arquivo e pasta.
  - Troque pelo botão de ícones no topo do explorador ou pela paleta de comandos.
- **Abas**
  - Indicador de alterações pendentes.
  - Ao fechar uma aba ou a janela com algo não salvo, a IDE pergunta antes ("Salvar tudo e fechar").
- **Terminal integrado (node-pty / ConPTY)**
  - Prompt de Comando ou PowerShell, já na pasta do projeto.
  - Painel retrátil e redimensionável.
- **Atualizações automáticas** (versão instalada), via GitHub Releases.

## Atalhos de teclado

| Atalho | Ação |
| :--- | :--- |
| `Ctrl + P` | Busca arquivo no projeto |
| `Ctrl + Shift + P` | Abre a paleta de comandos |
| `Ctrl + \` | Divide o editor (abre o arquivo ao lado) |
| `Ctrl + 1` / `Ctrl + 2` | Vai para o editor da esquerda / direita |
| `Ctrl + =` / `Ctrl + -` / `Ctrl + 0` | Aumenta / diminui / restaura o zoom da interface |
| `Ctrl + roda do mouse` | Aumenta ou diminui a fonte do editor |
| `Ctrl + S` | Salva o arquivo ativo |
| `Ctrl + W` | Fecha a aba ativa |
| `Ctrl + \`` | Abre ou fecha o terminal |
| `Ctrl + O` | Abre uma pasta |
| `Ctrl + F` / `Ctrl + H` | Busca / substitui no arquivo atual |

## Rodando a partir do código

Requisitos: **Windows 10/11** e **[Node.js 22+](https://nodejs.org/)**.

```bash
git clone https://github.com/CodigoRoxo/ZeusIDE.git
cd ZeusIDE
npm install
npm run dev
```

Você também pode dar um duplo clique em `run-zeus.bat`.

### Gerando o executável

```bash
npm run dist            # instalador  -> release/ZeusIDE-Setup-x.y.z.exe
```

A pasta `release/` é apagada antes de cada build, então ela só guarda a versão que você acabou de gerar. Os instaladores oficiais são gerados pelo GitHub Actions a cada tag de versão e ficam em [Releases](https://github.com/CodigoRoxo/ZeusIDE/releases).

## Estrutura do projeto

```
ZeusIDE/
├── electron/                 # Processo principal (Node.js)
│   ├── main.ts               # Janela, ciclo de vida e handlers IPC
│   ├── preload.ts            # Ponte segura renderer ↔ main (window.zeusAPI)
│   └── services/
│       ├── fileService.ts    # Leitura, escrita e listagem de arquivos
│       ├── terminalService.ts# Terminal nativo com node-pty
│       ├── watchService.ts   # Monitora mudanças na pasta aberta
│       └── updateService.ts  # Atualizações automáticas via GitHub Releases
├── src/                      # Interface (React + TypeScript + Tailwind)
│   ├── components/
│   │   ├── layout/           # Barra de título
│   │   ├── sidebar/          # Árvore de arquivos
│   │   ├── editor/           # Abas e editor Monaco
│   │   ├── palette/          # Ctrl+P / Ctrl+Shift+P
│   │   ├── terminal/         # Painel do terminal (xterm.js)
│   │   └── statusbar/        # Barra de status
│   ├── hooks/                # Estado de arquivos (useFileSystem) e abas (useTabs)
│   ├── theme/                # Temas do Monaco
│   └── types/
├── scripts/                  # Build e dev server
└── .github/workflows/        # CI e publicação de releases
```

## Contribuindo

Contribuições são muito bem-vindas! Leia o [CONTRIBUTING.md](CONTRIBUTING.md) para ver como rodar o projeto, o padrão dos commits e como abrir um pull request. Issues marcadas com `good first issue` são um ótimo ponto de partida.

## Licença

Distribuído sob a licença [MIT](LICENSE). Use, modifique e redistribua à vontade.

O tema de ícones Material vem do [Material Icon Theme](https://github.com/material-extensions/vscode-material-icon-theme) (© Material Extensions, licença MIT).

---

<div align="center">
Feito por <a href="https://www.youtube.com/@codigoroxo">Código Roxo</a> 💜
</div>
