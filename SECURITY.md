# Segurança: Diag Scan Tools

## Modelo de ameaça

O app abre documentos de terceiros (PDFs vindos de uma pasta pública do Google Drive) num computador de oficina. As proteções partem do princípio de que **qualquer documento ou resposta da rede pode ser malicioso**.

## Camadas

### 1. Processo
- Roda como usuário comum (`requestedExecutionLevel = asInvoker`). Nunca pede administrador.
- `SetDefaultDllDirectories` + `SetDllDirectory("")`: a pasta atual e o PATH saem da busca de DLLs (contra DLL planting).
- Instância única por usuário (mutex `Local\`).
- Dados apenas em `%LOCALAPPDATA%\DiagScanTools`.

### 2. Motor web (WebView2)
- Interface servida de **recursos embutidos no .exe** (`https://app.diagscan/`) via `WebResourceRequested`. Só `GET` e só caminhos sem `..` ou `\` são aceitos.
- Cabeçalhos em toda resposta: `Content-Security-Policy` (sem `unsafe-inline` e sem `unsafe-eval`; só `'self'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Cross-Origin-Opener-Policy`, `Permissions-Policy` negando câmera, microfone, localização, USB, serial, HID e pagamento.
- Desativados: DevTools (em Release), menu de contexto, diálogos de script, host objects, autofill, salvar senha, atalhos do navegador (F5, Ctrl+P, Ctrl+Shift+I…), gestos, página de erro, extensões.
- `NavigationStarting`: a janela principal só navega dentro de `https://app.diagscan/`.
- `FrameNavigationStarting`: iframes só para `app.diagscan` e `docs.diagscan`.
- `NewWindowRequested` e `DownloadStarting`: sempre bloqueados. Links externos passam pela lista branca.
- `PermissionRequested`: sempre negado.
- Documentos em cache aparecem como `https://docs.diagscan/` com `DenyCors` (somente leitura; scripts de outra origem não conseguem lê-los via fetch/XHR).

### 3. Ponte interface ⇄ sistema
- Só aceita mensagens cuja origem é `https://app.diagscan/` (um PDF aberto no iframe não consegue mandar comandos).
- Lista fechada de comandos (`doc.get`, `doc.saveAs`, `catalog.refresh`…). Qualquer outro é recusado.
- IDs: `^[A-Za-z0-9_-]{10,100}$`. Extensões: lista branca (`pdf`, `jpg`, `png`, `doc(x)`, `ppt(x)`, `xls(x)`, `odt`).
- Caminhos de arquivo sempre gerados pelo app e conferidos para ficarem dentro da pasta de cache (sem path traversal).
- Mensagens de erro para o usuário são genéricas: detalhes internos não vazam.

### 4. Rede e arquivos
- Só HTTPS para `drive.usercontent.google.com`, `drive.google.com`, `docs.google.com` e `*.googleusercontent.com`. Redirecionamentos são seguidos manualmente e cada destino é validado.
- TLS 1.2/1.3. Limite de 600 MB por arquivo, conferido durante o download.
- **Assinatura conferida** (magic bytes) antes de aceitar o arquivo. Gravação em `.part` com nome aleatório e `Move` atômico.
- Executáveis e scripts (`.exe`, `.msi`, `.bat`, `.ps1`, `.vbs`, `.js`, `.jar`, `.dll`, `.lnk`, `.reg`, `.hta`…) são **excluídos do índice**. O app nunca executa arquivos.
- Arquivos do Office só abrem no programa padrão depois que o usuário clica, e somente a partir do cache validado.

## Relatar um problema

Abra uma *issue* privada (Security Advisory) no GitHub do projeto.
