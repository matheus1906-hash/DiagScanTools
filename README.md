<p align="center"><img src="assets/logo.png" width="120" alt="Diag Scan Tools"></p>

<h1 align="center">Diag Scan Tools</h1>
<p align="center">Ferramenta para auxiliar o diagnóstico e guiar o mecânico diesel no dia a dia.<br>
Esquemas elétricos, manuais, códigos de falha e calculadoras: tudo interativo e num só lugar.</p>

---

## v0.1: o que já faz

| Área | O que tem |
|---|---|
| **Acervo e busca** | Os **1.517 arquivos** do acervo, classificados automaticamente por **área** (caminhões e máquinas), **53 marcas**, **11 sistemas** e **8 tipos de documento**. A busca entende **linguagem natural**: em "esquema elétrico do arla do scania r540" ela reconhece a marca, o modelo, o sistema e o tipo de documento e ignora palavras como "do". Também tolera erros de digitação ("esquena"), casa palavras pelo radical (elétrico/elétrica) e ordena por relevância. Mostra o que entendeu, a ficha do modelo e o esquema de referência ligado. |
| **Visualizador** | Tudo abre **dentro do app**: PDF, imagens e **Word, PowerPoint, Excel e ODT**, convertidos em texto, tabelas e imagens, sem macros e sem programa externo. Na primeira vez o arquivo é baixado, com barra de progresso; depois abre na hora, **sem internet**. Há download em lote para uso offline (acervo inteiro ou por marca), favoritos, histórico e "salvar cópia". |
| **Marcas** | Página por marca com a **logo oficial**, as **linhas e modelos** (motores, injeção, eletrônica, software de diagnóstico e pós-tratamento), o portal oficial, os motores, os esquemas de referência e os documentos. **60 linhas** de caminhões, ônibus, máquinas agrícolas e de construção, empilhadeiras e sistemas (Bosch, Delphi, Denso, ZF, Eaton, WABCO/Knorr). |
| **Esquemas** | **Biblioteca de esquemas desenhados no app**, com legenda de cores, tabela "fio por fio / como medir" e roteiro de diagnóstico: ARLA/SCR, common rail, rede CAN J1939, conectores de diagnóstico (OBD de 16 pinos e Deutsch de 9 pinos), sensores (NTC, 3 fios, Hall e indutivo), partida e carga 24 V, alimentação e massa de módulos, e reboque (ISO 7638 e ISO 1185). Há também mais de 200 diagramas do acervo, a **tabela de terminais DIN 72552** e o **relé de 5 pinos animado**. |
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
- Documentos vêm do **acervo próprio** (repositório [DiagScanTools-acervo](https://github.com/matheus1906-hash/DiagScanTools-acervo)) e cada um é conferido pelo **SHA-256 do índice** (embutido no .exe e completado pelo índice publicado). Downloads só via HTTPS (TLS 1.2+) para hosts fixos, com redirecionamentos validados, limite de 600 MB e **conferência da assinatura** do arquivo (um "PDF" que não começa com `%PDF` é descartado). A gravação é atômica.
- O app **nunca executa** arquivos baixados. Executáveis e scripts do Drive são excluídos do índice.
- DevTools, menu de contexto, autofill, atalhos do navegador, downloads da página e novas janelas ficam desativados. Links externos só abrem para uma lista fechada de domínios oficiais (conferida por `tools/check_hosts.py`).
- Sem privilégios de administrador (`asInvoker`), proteção contra DLL hijacking e instância única.

## Desenvolvimento

Tudo roda no GitHub Actions; não precisa de computador local:

- **Build Windows**: compila o .exe a cada push (baixe em *Actions → Build Windows → Artifacts*). Quando a `<Version>` do csproj muda, publica sozinho um novo lançamento (notas em `docs/releases/vX.Y.Z.md`).
- **Acervo** (no repositório [DiagScanTools-acervo](https://github.com/matheus1906-hash/DiagScanTools-acervo)): copia os documentos do Drive para a release `acervo` de lá. É incremental e roda sozinho todo dia para pegar os arquivos que a cota do Drive bloqueou. O app lê o índice publicado, então os arquivos novos aparecem sem precisar de outro .exe.

Para compilar à mão (opcional): Windows 10/11 e [.NET 10 SDK](https://dotnet.microsoft.com/download).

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
  Acervo.cs           índice do acervo próprio (embutido no build + índice publicado)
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

A cada push o GitHub Actions compila o .exe. Ao mudar a versão no csproj, ele publica um novo lançamento com o .exe e o hash SHA-256.

## Conteúdo

Os documentos ficam no **acervo próprio** da plataforma: pacotes anexados à release `acervo` do repositório [DiagScanTools-acervo](https://github.com/matheus1906-hash/DiagScanTools-acervo), com um índice (posição, tamanho e SHA-256 de cada arquivo). O app baixa só o trecho de cada documento e confere o hash. Enquanto um arquivo ainda não foi copiado, o app o busca no Drive de origem como reserva. Manuais e esquemas pertencem aos respectivos fabricantes e autores.

**Logos das marcas:** os arquivos em `src/DiagScanTools/wwwroot/img/brands/` vêm do [Wikimedia Commons](https://commons.wikimedia.org) (o link de cada um está em `js/data/logos.js`). Todas as marcas e logotipos são propriedade dos respectivos donos e aparecem aqui só para identificar a marca de cada documento — o Diag Scan Tools não tem vínculo nem endosso de nenhum fabricante. Para atualizar: `python -I tools/install_logos.py <pasta baixada>`.

## Uso offline

A interface, a base técnica, as calculadoras, as logos e o índice do acervo vão **dentro do .exe** e funcionam sem internet. Os documentos ficam no computador depois de abertos uma vez; para ter tudo de uma vez, use **Ajustes → Usar sem internet → Baixar para offline** (ou o mesmo botão na página de cada marca). O download pode ser cancelado e retomado.

## Próximos passos (ideias para a v0.2)

- Busca **dentro** do texto dos PDFs (índice de conteúdo).
- Esquemas vetoriais interativos: clicar num fio e destacar o circuito inteiro.
- Fichas por modelo (ECU, câmbio, tabela de torque) com dados conferidos no manual de cada chassi.
- Notas e marcações do mecânico por documento.
- Atualização automática do app.
