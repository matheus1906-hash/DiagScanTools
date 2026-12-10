<p align="center"><img src="assets/logo.png" width="120" alt="Diag Scan Tools"></p>

<h1 align="center">Diag Scan Tools</h1>
<p align="center">Ferramenta para auxiliar o diagnóstico e guiar o mecânico diesel no dia a dia.<br>
Esquemas elétricos, manuais, códigos de falha e calculadoras: tudo interativo e num só lugar.</p>

---

## v0.1: o que já faz

| Área | O que tem |
|---|---|
| **Acervo** | Os **1.517 arquivos** da pasta "MECÂNICA PESADA" do Google Drive, classificados automaticamente por **área** (caminhões e máquinas), **53 marcas**, **11 sistemas** e **8 tipos de documento**. Busca instantânea (menos de 10 ms) com sinônimos (arla→scr, freio→ebs/abs, esquema→diagrama…) e termos destacados. Cópias repetidas são agrupadas. |
| **Visualizador** | Abre o PDF dentro do app. Na primeira vez baixa do Drive (com barra de progresso). Depois abre na hora, **mesmo sem internet**. Favoritos, histórico, "salvar cópia" e "abrir no Drive". |
| **Marcas** | Página por montadora (Scania, Volvo, DAF, Mercedes-Benz, VW/MAN, Iveco, Ford, Sinotruk…), por linha amarela/verde (CAT, John Deere, Case, New Holland, Komatsu, JCB…) e por fabricante de sistemas (Bosch, Delphi, ZF, Eaton, Cummins, MWM…). |
| **Esquemas** | 200+ diagramas e pinagens, filtro por marca, **tabela interativa de terminais DIN 72552** (15, 30, 31, 50, 58, 85/86/87…) e **relé de 5 pinos animado**: clique nos pinos e energize a bobina. |
| **Códigos de falha** | Tabelas do acervo + **decodificador SAE J1939 (SPN/FMI)** que reconhece os SPNs da base técnica, com dicas de medição e **teste da rede CAN** (60 Ω / 120 Ω / curto / aberto). |
| **Base técnica** | Referência offline com **fonte oficial citada em cada bloco**: 12 softwares e portais de fábrica (Scania SDP3/SWS, Volvo PTT, DAF DAVIE4, Daimler Truck Diagnostics/XENTRY, MAN-cats III, Iveco E.A.SY., Cummins INSITE/QuickServe, Cat ET/SIS 2.0, John Deere, CNH EST, Komatsu KOMTRAX), **82 SPNs J1939** explicados com dica de medição, 19 famílias de motores com tipo de injeção, fases PROCONVE P5–P8, ARLA 32, diesel S10/S500, roteiros de diagnóstico e glossário. A página de cada marca mostra o portal oficial e os motores dela. |
| **Ferramentas** | Lei de Ohm e potência, queda de tensão no chicote (com seção mínima recomendada), conversores de torque, pressão e temperatura, estado de carga da bateria 12/24 V. |
| **Experiência** | Tema escuro "oficina" e tema claro, busca global **Ctrl+K** (documentos, marcas, SPNs e páginas), ripple nos botões e entradas curtas (≤ 200 ms, só `transform`/`opacity`, sem desfoque). Abre em ~0,25 s. Opção de reduzir animações. |

A estrutura segue o padrão do **AulaViva Studio**: trilho de ícones à esquerda, barra superior com busca Ctrl+K, início em blocos (bento) e acervo com filtros em chips.

## Baixar e usar

1. Baixe o `DiagScanTools.exe` em **[Releases](../../releases)**.
2. Dê dois cliques. Não precisa instalar nada nem ser administrador. (O .exe tem ~117 MB porque vai sem compressão — assim abre bem mais rápido.)
   - Precisa do *Microsoft Edge WebView2 Runtime*, que já vem no Windows 10/11 atualizados. Se faltar, o app avisa e mostra o link oficial.

Os dados ficam em `%LOCALAPPDATA%\DiagScanTools` (documentos baixados, índice atualizado e posição da janela).

## Segurança

Veja [SECURITY.md](SECURITY.md). Em resumo:

- A interface vai **embutida no .exe** e é servida da memória: não há arquivos de página no disco para adulterar.
- **CSP rígida**: sem scripts externos, `eval`, plugins, formulários, câmera, microfone ou localização.
- A página só fala com o sistema por uma **lista fechada de comandos**, e todo argumento é validado (IDs do Drive por regex, extensões por lista branca).
- Downloads **só de servidores do Google via HTTPS (TLS 1.2+)**, com redirecionamentos validados, limite de 600 MB e **conferência da assinatura** do arquivo (um "PDF" que não começa com `%PDF` é descartado). A gravação é atômica.
- O app **nunca executa** arquivos baixados. Executáveis e scripts do Drive são excluídos do índice.
- DevTools, menu de contexto, autofill, atalhos do navegador, downloads da página e novas janelas ficam desativados. Links externos só abrem para uma lista fechada de domínios oficiais (conferida por `tools/check_hosts.py`).
- Sem privilégios de administrador (`asInvoker`), proteção contra DLL hijacking e instância única.

## Desenvolvimento

Requisitos: Windows 10/11 e [.NET 10 SDK](https://dotnet.microsoft.com/download).

```powershell
.\build.ps1                               # gera dist\DiagScanTools.exe + SHA256.txt
dotnet run --project src\DiagScanTools    # modo debug (DevTools habilitado)
```

Estrutura:

```
src/DiagScanTools/
  Program.cs          entrada, instância única, checagem do WebView2
  MainForm.cs         janela, WebView2 endurecido, CSP e servidor de recursos embutidos
  Bridge.cs           ponte interface ⇄ sistema (lista fechada de comandos)
  DocumentStore.cs    download seguro + cache offline
  DriveCatalog.cs     leitura do índice da pasta pública do Drive
  wwwroot/            interface (HTML/CSS/JS sem dependências externas)
    js/app.js         entrada: eventos globais e inicialização
    js/router.js      rota → página
    js/core/          dom, estado/preferências, navegação, ponte nativa
    js/data/          catalog.js (classificação + busca), kb.js (base técnica com fontes)
    js/ui/            componentes, visualizador, paleta Ctrl+K, tema, ferramentas
    js/pages/         uma página por arquivo (render + wire)
    data/catalog.json snapshot do índice do Drive (só nomes e IDs)
tools/crawl_drive.py  regenera o snapshot do índice
tools/check_hosts.py  confere se os links da base técnica estão na lista de domínios permitidos
```

Para atualizar o índice embutido:

```powershell
python -I -X utf8 tools\crawl_drive.py 1IIkx6gF4v2Bqv2MyrQX8MSJauNCO8Acf src\DiagScanTools\wwwroot\data\catalog.json
```

No app, **Ajustes → Atualizar acervo** faz o mesmo sem recompilar.

A cada push o GitHub Actions compila o .exe. Ao criar uma tag `v*` (ex.: `v0.1.0`), ele publica o Release com o .exe e o hash SHA-256.

## Conteúdo

Este repositório **não contém os documentos**, só o índice (nomes e IDs) da pasta pública do Google Drive. Os arquivos são baixados direto do Drive sob demanda. Manuais e esquemas pertencem aos respectivos fabricantes e autores.

## Próximos passos (ideias para a v0.2)

- Busca **dentro** do texto dos PDFs (índice de conteúdo).
- Esquemas vetoriais interativos: clicar num fio e destacar o circuito inteiro.
- Fichas por modelo (ECU, câmbio, tabela de torque) com dados conferidos no manual de cada chassi.
- Notas e marcações do mecânico por documento.
- Atualização automática do app.
