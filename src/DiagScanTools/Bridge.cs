using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace DiagScanTools;

/// <summary>
/// Ponte interface ⇄ sistema. A página só consegue pedir as ações desta lista fechada,
/// e todo argumento é validado aqui (IDs por regex, extensões por lista branca).
/// </summary>
internal sealed class Bridge(MainForm form, WebView2 web)
{
    private readonly DocumentStore _docs = new();
    private readonly Updater _updater = new();
    private CancellationTokenSource? _crawlCts;

    public async void OnMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        // Só aceita mensagens da própria interface (nunca de um documento aberto no visualizador).
        if (!e.Source.StartsWith(MainForm.AppOrigin + "/", StringComparison.Ordinal)) return;

        int reqId = 0;
        try
        {
            using var doc = JsonDocument.Parse(e.WebMessageAsJson, new JsonDocumentOptions { MaxDepth = 8 });
            var root = doc.RootElement;
            reqId = root.GetProperty("id").GetInt32();
            var cmd = root.GetProperty("cmd").GetString() ?? "";
            var args = root.TryGetProperty("args", out var a) ? a : default;
            var data = await HandleAsync(cmd, args);
            Reply(reqId, true, data, null);
        }
        catch (UserFacingException ex) { Reply(reqId, false, null, ex.Message); }
        catch (OperationCanceledException) { Reply(reqId, false, null, "Operação cancelada."); }
        catch (HttpRequestException) { Reply(reqId, false, null, "Sem conexão com a internet ou o acervo não respondeu."); }
        catch (Exception) { Reply(reqId, false, null, "Não foi possível concluir a ação."); }
    }

    private static string Str(JsonElement args, string name, int max = 400)
    {
        if (args.ValueKind != JsonValueKind.Object || !args.TryGetProperty(name, out var v) || v.ValueKind != JsonValueKind.String)
            throw new UserFacingException("Pedido inválido.");
        var s = v.GetString()!;
        if (s.Length > max) throw new UserFacingException("Pedido inválido.");
        return s;
    }

    private async Task<(string Id, string Ext)> DocAsync(JsonElement args)
    {
        var id = Str(args, "id", 100);
        if (!AppPaths.IsValidId(id)) throw new UserFacingException("Documento inválido.");
        // Documento que ainda não está no índice conhecido: busca o índice publicado (uma vez por sessão).
        if (!Acervo.TryGet(id, out _)) await _docs.EnsureIndexAsync();
        // O tipo real vem do acervo (arquivos sem extensão no nome ou convertidos para PDF); senão, do nome.
        var ext = (Acervo.TryGet(id, out var entry) ? entry.Ext : null)
                  ?? FileKinds.ExtFromName(Str(args, "name"))
                  ?? throw new UserFacingException("Este tipo de arquivo não pode ser aberto pelo app.");
        return (id, ext);
    }

    private async Task<JsonNode?> HandleAsync(string cmd, JsonElement args)
    {
        switch (cmd)
        {
            case "update.check":
            {
                var rel = await _updater.CheckAsync(CancellationToken.None);
                return new JsonObject
                {
                    ["current"] = Updater.Current.ToString(3),
                    ["available"] = rel is not null,
                    ["version"] = rel?.Version.ToString(3),
                    ["notes"] = rel?.Notes,
                    ["size"] = rel?.Size,
                };
            }

            case "update.install":
            {
                var exe = await _updater.DownloadAndInstallAsync(
                    (done, total) => Post(new JsonObject { ["evt"] = "upd", ["done"] = done, ["total"] = total }),
                    CancellationToken.None);
                // Responde à interface primeiro; reinicia logo depois.
                _ = Task.Delay(600).ContinueWith(_ => form.BeginInvoke(() => { Updater.Restart(exe); Application.Exit(); }), TaskScheduler.Default);
                return true;
            }

            case "print.pdf":
            {
                // Salva a página atual (ficha técnica) em PDF; o CSS de impressão esconde menus e botões.
                var name = SanitizeFileName(Str(args, "name", 160));
                var path = await OnUi(() =>
                {
                    using var dlg = new SaveFileDialog
                    {
                        FileName = name + ".pdf", Filter = "PDF (*.pdf)|*.pdf", DefaultExt = ".pdf",
                        AddExtension = true, OverwritePrompt = true, CheckPathExists = true,
                        InitialDirectory = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
                    };
                    return dlg.ShowDialog(form) == DialogResult.OK ? dlg.FileName : null;
                });
                if (path is null) return false;
                if (!string.Equals(Path.GetExtension(path), ".pdf", StringComparison.OrdinalIgnoreCase)) path += ".pdf";
                var printed = await await OnUi(() =>
                {
                    var ps = web.CoreWebView2.Environment.CreatePrintSettings();
                    ps.ShouldPrintBackgrounds = true;
                    ps.ShouldPrintHeaderAndFooter = false;
                    ps.MarginTop = ps.MarginBottom = 0.45;
                    ps.MarginLeft = ps.MarginRight = 0.45;
                    return web.CoreWebView2.PrintToPdfAsync(path, ps);
                });
                if (!printed) throw new UserFacingException("Não foi possível gerar o PDF.");
                return true;
            }

            case "update.page":
                SafeShell.OpenUrl(Updater.ReleasesPage);
                return true;

            case "app.info":
            {
                var (c, b) = DocumentStore.Stats();
                return new JsonObject
                {
                    ["version"] = typeof(Bridge).Assembly.GetName().Version?.ToString(3),
                    ["runtime"] = CoreWebView2Environment.GetAvailableBrowserVersionString(),
                    ["cacheCount"] = c, ["cacheBytes"] = b,
                    ["userCatalog"] = File.Exists(AppPaths.UserCatalog),
                };
            }

            case "doc.cached":
            {
                var arr = new JsonArray();
                foreach (var id in DocumentStore.CachedIds()) arr.Add(id);
                return arr;
            }

            case "doc.get":
            {
                var (id, ext) = await DocAsync(args);
                var path = await _docs.GetAsync(id, ext,
                    (done, total) => Post(new JsonObject { ["evt"] = "dl", ["id"] = id, ["done"] = done, ["total"] = total }),
                    CancellationToken.None);
                var kind = FileKinds.KindOf(ext);
                return new JsonObject
                {
                    ["kind"] = kind,
                    ["url"] = kind is "pdf" or "image" ? $"https://{MainForm.DocsHost}/{Path.GetFileName(path)}" : null,
                    ["bytes"] = new FileInfo(path).Length,
                    ["ext"] = ext.TrimStart('.'),
                };
            }

            case "doc.office":
            {
                var (id, ext) = await DocAsync(args);
                if (ext is not (".docx" or ".pptx" or ".xlsx" or ".odt"))
                    throw new UserFacingException("Formato antigo do Office (.doc/.ppt/.xls): use \"Salvar cópia\" para abrir no seu programa.");
                var path = await _docs.GetAsync(id, ext, null, CancellationToken.None);
                return await Task.Run(() => OfficeReader.Read(path, ext));
            }

            case "doc.saveAs":
            {
                var (id, ext) = await DocAsync(args);
                var path = await _docs.GetAsync(id, ext, null, CancellationToken.None);
                var suggested = SanitizeFileName(Path.GetFileNameWithoutExtension(Str(args, "name"))) + ext;
                var saved = await OnUi(() =>
                {
                    using var dlg = new SaveFileDialog
                    {
                        FileName = suggested, Filter = $"Documento (*{ext})|*{ext}", DefaultExt = ext,
                        AddExtension = true, OverwritePrompt = true, CheckPathExists = true,
                        InitialDirectory = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
                    };
                    return dlg.ShowDialog(form) == DialogResult.OK ? dlg.FileName : null;
                });
                if (saved is null) return false;
                if (!string.Equals(Path.GetExtension(saved), ext, StringComparison.OrdinalIgnoreCase)) saved += ext;
                await Task.Run(() => File.Copy(path, saved, overwrite: true));
                return true;
            }

            case "cache.clear":
                DocumentStore.Clear();
                return null;

            case "catalog.refresh":
            {
                _crawlCts?.Cancel();
                _crawlCts = new CancellationTokenSource(TimeSpan.FromMinutes(5));
                var obj = await DriveCatalog.CrawlAsync(DriveCatalog.DefaultRoot,
                    (folders, files) => Post(new JsonObject { ["evt"] = "crawl", ["folders"] = folders, ["files"] = files }),
                    _crawlCts.Token);
                return new JsonObject { ["files"] = ((JsonArray)obj["items"]!).Count, ["folders"] = ((JsonArray)obj["paths"]!).Count };
            }

            case "win.fullscreen":
                await OnUi(() => { form.ToggleFullscreen(); return true; });
                return form.IsFullscreen;

            case "win.theme":
            {
                var dark = Str(args, "mode", 10) == "dark";
                await OnUi(() => { form.SetTitleBarDark(dark); return true; });
                return null;
            }

            case "link.open":
            {
                var url = Str(args, "url", 300);
                if (!SafeShell.OpenUrl(url)) throw new UserFacingException("Link bloqueado por segurança.");
                return null;
            }

            default:
                throw new UserFacingException("Ação desconhecida.");
        }
    }

    private static string SanitizeFileName(string s)
    {
        var bad = Path.GetInvalidFileNameChars();
        var clean = new string(s.Select(c => bad.Contains(c) ? '_' : c).ToArray()).Trim(' ', '.');
        if (clean.Length == 0) clean = "documento";
        return clean.Length > 120 ? clean[..120] : clean;
    }

    private Task<T> OnUi<T>(Func<T> fn)
    {
        var tcs = new TaskCompletionSource<T>();
        form.BeginInvoke(() => { try { tcs.SetResult(fn()); } catch (Exception ex) { tcs.SetException(ex); } });
        return tcs.Task;
    }

    private void Reply(int id, bool ok, JsonNode? data, string? error) =>
        Post(new JsonObject { ["id"] = id, ["ok"] = ok, ["data"] = data, ["error"] = error });

    private void Post(JsonObject msg)
    {
        var json = msg.ToJsonString();
        if (form.IsDisposed) return;
        form.BeginInvoke(() => { try { web.CoreWebView2?.PostWebMessageAsJson(json); } catch { } });
    }
}
