# Importar uma pasta do computador para o acervo

Use quando os arquivos estão num computador (soltos ou em .zip) e não no Drive.
O script roda uma vez no computador onde a pasta está; depois tudo volta a funcionar na nuvem.

## Preparar (uma vez)

1. Instale o **Git** (https://git-scm.com), o **Python 3.10+** (https://www.python.org, marque "Add to PATH")
   e o **GitHub CLI** (https://cli.github.com).
2. No terminal: `gh auth login` (entre com a conta dona do repositório).
3. Baixe o repositório:
   ```
   git clone https://github.com/matheus1906-hash/DiagScanTools.git
   cd DiagScanTools
   ```

## Importar

```
python -I tools/importar_pasta.py "C:\Users\VORTEX\Desktop\DiagScanTools BASE" --simular
python -I tools/importar_pasta.py "C:\Users\VORTEX\Desktop\DiagScanTools BASE"
git add src/DiagScanTools/wwwroot/data/extra.json
git commit -m "Acervo: importa a pasta DiagScanTools BASE"
git push
```

- `--simular` só lê e conta (novos, repetidos, já no acervo, ignorados); não envia nada.
- A importação de verdade envia pacotes de até 1,9 GB para a release `acervo` do repositório
  DiagScanTools-acervo. Se a internet cair, rode de novo: o que já subiu não é enviado outra vez.
- O relatório `importacao-relatorio.txt` lista o que foi ignorado (tipo não aceito, zip ilegível, PDF falso).
- Aceita PDF, JPG, PNG, Word, Excel, PowerPoint e ODT. `.rar` e `.7z` não são abertos: extraia antes ou
  converta para .zip.

Depois do `git push`, o GitHub gera um .exe novo e os documentos aparecem no app (marca, sistema e tipo
são reconhecidos pelo nome do arquivo e pelas pastas).

## Pelo MEGA (sem usar o computador)

Suba a pasta para o MEGA, copie o link com a chave e rode o workflow **Importar MEGA** no repositório
DiagScanTools-acervo (Actions → Importar MEGA → Run workflow, colando o link), ou guarde o link no segredo
`MEGA_LINK` para ele rodar sozinho todo dia até terminar. O índice fica em `extra.json` na release do acervo
e é embutido no próximo build.

## Com o Claude Code no computador

Abra o Claude Code (app desktop ou `claude` no terminal) dentro da pasta `DiagScanTools` clonada e envie:

> Leia docs/IMPORTAR_PASTA.md e importe a pasta "C:\Users\VORTEX\Desktop\DiagScanTools BASE" para o acervo:
> rode primeiro com --simular e me mostre o resumo; se estiver ok, rode a importação, faça commit de
> extra.json e git push. Depois resuma o relatório.
